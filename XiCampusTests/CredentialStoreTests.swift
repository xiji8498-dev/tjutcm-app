import Foundation
import Testing
@testable import XiCampusCore
import XiCampusConnectivity

final class MemoryCredentialVault: CredentialVault, Sendable {
    struct State {
        var data: Data?
        var failReads = false
        var failWrites = false
        var discardWrites = false
        var writes = 0
        var deletes = 0
    }
    let state = ConnectivityLock(State())
    func read() throws -> Data? {
        try state.use { state -> Result<Data?, CredentialStoreError> in
            if state.failReads { return .failure(.keychain(-25308)) }
            return .success(state.data)
        }.get()
    }
    func write(_ data: Data) throws {
        try state.use { state -> Result<Void, CredentialStoreError> in
            if state.failWrites { return .failure(.keychain(-25308)) }
            state.writes += 1
            if !state.discardWrites { state.data = data }
            return .success(())
        }.get()
    }
    func delete() { state.use { $0.data = nil; $0.deletes += 1 } }
}

actor MemoryLegacyCredentials: LegacyCredentialSource {
    var value: Credentials?
    var removalFails = false
    var replacement: Credentials?
    private(set) var removals = 0
    init(_ value: Credentials? = nil) { self.value = value }
    func read() -> Credentials? { value }
    func setRemovalFails(_ value: Bool) { removalFails = value }
    func replaceDuringRemoval(with value: Credentials) { replacement = value }
    func remove(ifMatching credentials: Credentials) throws {
        if let replacement { value = replacement }
        if removalFails { throw CredentialStoreError.legacyChanged }
        guard value == credentials else { throw CredentialStoreError.legacyChanged }
        value = nil
        removals += 1
    }
}

struct CredentialStoreTests {
    let value = Credentials(account: "test-student", password: "test-only-密码 !")

    @Test func savesReadsReplacesAndDeletesCredentialsInVault() async throws {
        let vault = MemoryCredentialVault()
        let store = CredentialStore(vault: vault)
        #expect(try await store.load() == nil)
        try await store.save(value)
        #expect(try await store.load() == value)
        let updated = Credentials(account: value.account, password: "updated-test-only")
        try await store.save(updated)
        #expect(try await store.load() == updated)
        try await store.delete()
        #expect(try await store.load() == nil)
        #expect(vault.state.use { $0.writes } == 2)
    }

    @Test func rejectsEmptyAccountOrPasswordWithoutChangingStoredValue() async throws {
        let vault = MemoryCredentialVault()
        let store = CredentialStore(vault: vault)
        try await store.save(value)
        for invalid in [Credentials(account: " \n", password: "x"), Credentials(account: "x", password: "")] {
            await #expect(throws: CredentialStoreError.invalidCredentials) { try await store.save(invalid) }
        }
        #expect(try await store.load() == value)
        #expect(vault.state.use { $0.writes } == 1)
    }

    @Test func unreadableAndFuturePayloadsAreNotDeletedOrOverwritten() async {
        for data in [Data("broken".utf8), Data(#"{"version":2,"account":"test","password":"test-only"}"#.utf8)] {
            let vault = MemoryCredentialVault()
            vault.state.use { $0.data = data }
            let store = CredentialStore(vault: vault)
            await #expect(throws: CredentialStoreError.invalidStoredData) { try await store.load() }
            #expect(vault.state.use { $0.data } == data)
            #expect(vault.state.use { $0.deletes } == 0)
        }
    }

    @Test func missingLegacyCredentialsDoNotReadOrWriteKeychain() async throws {
        let vault = MemoryCredentialVault()
        vault.state.use { $0.failReads = true }
        let store = CredentialStore(vault: vault)
        #expect(try await store.migrateLegacy(from: MemoryLegacyCredentials()) == .notNeeded)
        #expect(vault.state.use { $0.writes } == 0)
    }

    @Test func migrationVerifiesThenDeletesPlaintextAndIsIdempotent() async throws {
        let vault = MemoryCredentialVault()
        let source = MemoryLegacyCredentials(value)
        let store = CredentialStore(vault: vault)
        #expect(try await store.migrateLegacy(from: source) == .migrated)
        #expect(try await store.load() == value)
        #expect(await source.value == nil)
        #expect(try await store.migrateLegacy(from: source) == .notNeeded)
        #expect(vault.state.use { $0.writes } == 1)
        #expect(await source.removals == 1)
    }

    @Test func lockedKeychainOrWriteFailurePreservesPlaintextForRetry() async {
        for failOnRead in [true, false] {
            let vault = MemoryCredentialVault()
            vault.state.use { $0.failReads = failOnRead; $0.failWrites = !failOnRead }
            let source = MemoryLegacyCredentials(value)
            let store = CredentialStore(vault: vault)
            await #expect(throws: CredentialStoreError.keychain(-25308)) { try await store.migrateLegacy(from: source) }
            #expect(await source.value == value)
            #expect(await source.removals == 0)
        }
    }

    @Test func unsuccessfulReadbackNeverDeletesPlaintext() async {
        let vault = MemoryCredentialVault()
        vault.state.use { $0.discardWrites = true }
        let source = MemoryLegacyCredentials(value)
        let store = CredentialStore(vault: vault)
        await #expect(throws: CredentialStoreError.migrationVerificationFailed) {
            try await store.migrateLegacy(from: source)
        }
        #expect(await source.value == value)
    }

    @Test func interruptedCleanupRetriesWithoutOverwritingVerifiedKeychainItem() async throws {
        let vault = MemoryCredentialVault()
        let source = MemoryLegacyCredentials(value)
        await source.setRemovalFails(true)
        let store = CredentialStore(vault: vault)
        await #expect(throws: CredentialStoreError.legacyChanged) { try await store.migrateLegacy(from: source) }
        #expect(try await store.load() == value)
        #expect(await source.value == value)
        await source.setRemovalFails(false)
        #expect(try await store.migrateLegacy(from: source) == .migrated)
        #expect(await source.value == nil)
        #expect(vault.state.use { $0.writes } == 1)
    }

    @Test func conflictingKeychainCredentialsAreNotOverwritten() async throws {
        let vault = MemoryCredentialVault()
        let store = CredentialStore(vault: vault)
        let newer = Credentials(account: value.account, password: "newer-test-only")
        try await store.save(newer)
        let source = MemoryLegacyCredentials(value)
        await #expect(throws: CredentialStoreError.migrationConflict) { try await store.migrateLegacy(from: source) }
        #expect(try await store.load() == newer)
        #expect(await source.value == value)
    }

    @Test func changedLegacySourceIsNotDeletedDuringMigration() async throws {
        let store = CredentialStore(vault: MemoryCredentialVault())
        let source = MemoryLegacyCredentials(value)
        let replacement = Credentials(account: "other-test-user", password: "test-only")
        await source.replaceDuringRemoval(with: replacement)
        await #expect(throws: CredentialStoreError.legacyChanged) { try await store.migrateLegacy(from: source) }
        #expect(await source.value == replacement)
        #expect(try await store.load() == value)
    }

    @Test func preparationRecordsOnlyFixedCategoriesAndCredentialsDescriptionIsRedacted() async throws {
        let logger = RecordingSyncLogger()
        let vault = MemoryCredentialVault()
        let source = MemoryLegacyCredentials(value)
        let store = CredentialStore(vault: vault, legacy: source, logger: logger)
        vault.state.use { $0.failWrites = true }
        await #expect(throws: CredentialStoreError.keychain(-25308)) { try await store.prepare() }
        #expect(logger.events == [.credentialPreparationFailed])
        vault.state.use { $0.failWrites = false }
        try await store.prepare()
        #expect(logger.events == [.credentialPreparationFailed, .credentialMigrationSucceeded])
        #expect(!String(describing: value).contains(value.account))
        #expect(!String(reflecting: value).contains(value.password))
        let log = logger.events.map(\.rawValue).joined()
        #expect(!log.contains(value.account))
        #expect(!log.contains(value.password))
    }

    @Test func realPreferenceAdapterMigratesOnlyExplicitLegacyKeys() async throws {
        let suite = "XiCampus.CredentialTests.\(UUID().uuidString)"
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        defaults.set(value.account, forKey: UserDefaultsLegacyCredentialSource.accountKey)
        defaults.set(value.password, forKey: UserDefaultsLegacyCredentialSource.passwordKey)
        defaults.set("untouched", forKey: "unrelated.setting")
        let source = UserDefaultsLegacyCredentialSource(suiteName: suite)
        let store = CredentialStore(vault: MemoryCredentialVault())
        #expect(try await store.migrateLegacy(from: source) == .migrated)
        #expect(defaults.object(forKey: UserDefaultsLegacyCredentialSource.accountKey) == nil)
        #expect(defaults.object(forKey: UserDefaultsLegacyCredentialSource.passwordKey) == nil)
        #expect(defaults.string(forKey: "unrelated.setting") == "untouched")
        #expect(try await store.load() == value)
    }

    @Test func incompletePlaintextPairIsPreservedWithoutCreatingEmptyCredentials() async throws {
        let suite = "XiCampus.CredentialTests.\(UUID().uuidString)"
        let defaults = try #require(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        defaults.set(value.password, forKey: UserDefaultsLegacyCredentialSource.passwordKey)
        let source = UserDefaultsLegacyCredentialSource(suiteName: suite)
        let vault = MemoryCredentialVault()
        let store = CredentialStore(vault: vault)
        await #expect(throws: CredentialStoreError.invalidLegacyData) { try await store.migrateLegacy(from: source) }
        #expect(defaults.string(forKey: UserDefaultsLegacyCredentialSource.passwordKey) == value.password)
        #expect(vault.state.use { $0.writes } == 0)
    }
}
