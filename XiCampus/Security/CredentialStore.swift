import Foundation

/// Intentionally not Codable: only the private Keychain payload is serialized.
public struct Credentials: Equatable, Sendable, CustomStringConvertible, CustomDebugStringConvertible {
    public let account: String
    public let password: String

    public init(account: String, password: String) {
        self.account = account
        self.password = password
    }

    public var description: String { "Credentials(<redacted>)" }
    public var debugDescription: String { description }

    var isValid: Bool { !account.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && !password.isEmpty }
}

public enum CredentialStoreError: Error, Equatable {
    case invalidCredentials, invalidStoredData, invalidLegacyData
    case migrationConflict, migrationVerificationFailed, legacyChanged
    case keychain(Int32), unsupportedPlatform
}

public protocol CredentialVault: Sendable {
    func read() throws -> Data?
    func write(_ data: Data) throws
    func delete() throws
}

public protocol CredentialPreparing: Sendable {
    func prepare() async throws
}

public protocol LegacyCredentialSource: Sendable {
    func read() async throws -> Credentials?
    func remove(ifMatching credentials: Credentials) async throws
}

public enum CredentialMigrationResult: Equatable, Sendable { case notNeeded, migrated }

/// One active teaching-system identity, in an app-private Keychain item. VPN
/// credentials must use a separate item when that authentication is integrated.
public actor CredentialStore: CredentialPreparing {
    private struct Payload: Codable {
        let version: Int
        let account: String
        let password: String
    }

    private let vault: any CredentialVault
    private let legacy: (any LegacyCredentialSource)?
    private let logger: any SyncLogging

    public init() {
        vault = KeychainCredentialVault()
        legacy = UserDefaultsLegacyCredentialSource()
        logger = SyncLogger()
    }

    public init(vault: any CredentialVault, legacy: (any LegacyCredentialSource)? = nil,
                logger: any SyncLogging = SyncLogger()) {
        self.vault = vault
        self.legacy = legacy
        self.logger = logger
    }

    public func load() throws -> Credentials? {
        guard let data = try vault.read() else { return nil }
        guard let value = try? JSONDecoder().decode(Payload.self, from: data), value.version == 1 else {
            throw CredentialStoreError.invalidStoredData
        }
        let credentials = Credentials(account: value.account, password: value.password)
        guard credentials.isValid else { throw CredentialStoreError.invalidStoredData }
        return credentials
    }

    public func save(_ credentials: Credentials) throws {
        guard credentials.isValid else { throw CredentialStoreError.invalidCredentials }
        // This Data is passed only to Security.framework, never to a file or preferences.
        let payload = Payload(version: 1, account: credentials.account, password: credentials.password)
        try vault.write(JSONEncoder().encode(payload))
    }

    public func delete() throws { try vault.delete() }

    public func prepare() async throws {
        guard let legacy else { return }
        do {
            if try await migrateLegacy(from: legacy) == .migrated {
                logger.record(.credentialMigrationSucceeded)
            }
        } catch {
            logger.record(.credentialPreparationFailed)
            throw error
        }
    }

    /// Write, read back, then remove the matching legacy pair. If the app exits
    /// after writing, the next attempt verifies that item and safely finishes.
    public func migrateLegacy(from source: any LegacyCredentialSource) async throws -> CredentialMigrationResult {
        guard let old = try await source.read() else { return .notNeeded }
        try Task.checkCancellation()
        guard old.isValid else { throw CredentialStoreError.invalidLegacyData }
        if let existing = try load() {
            guard existing == old else { throw CredentialStoreError.migrationConflict }
        } else {
            try save(old)
        }
        guard try load() == old else { throw CredentialStoreError.migrationVerificationFailed }
        try Task.checkCancellation()
        try await source.remove(ifMatching: old)
        return .migrated
    }
}
