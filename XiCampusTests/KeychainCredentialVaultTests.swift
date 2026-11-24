import Foundation
import Testing
@testable import XiCampusCore
import XiCampusConnectivity
#if canImport(Security)
import Security
import LocalAuthentication

final class MockSecurityItems: SecurityItemOperating, Sendable {
    struct State {
        var data: Data?
        var readStatus: OSStatus = errSecSuccess
        var updateStatuses: [OSStatus] = [errSecItemNotFound]
        var addStatus: OSStatus = errSecSuccess
        var deleteStatus: OSStatus = errSecSuccess
        var queries: [[String: Any]] = []
        var attributes: [[String: Any]] = []
        var additions: [[String: Any]] = []
        var deletions = 0
    }
    let state = ConnectivityLock(State())
    func copyMatching(_ query: [String: Any]) -> (OSStatus, AnyObject?) {
        state.use { $0.queries.append(query); return ($0.readStatus, $0.data as AnyObject?) }
    }
    func add(_ attributes: [String: Any]) -> OSStatus {
        state.use { $0.additions.append(attributes); return $0.addStatus }
    }
    func update(_ query: [String: Any], attributes: [String: Any]) -> OSStatus {
        state.use {
            $0.queries.append(query); $0.attributes.append(attributes)
            return $0.updateStatuses.isEmpty ? errSecSuccess : $0.updateStatuses.removeFirst()
        }
    }
    func delete(_ query: [String: Any]) -> OSStatus {
        state.use { $0.queries.append(query); $0.deletions += 1; return $0.deleteStatus }
    }
}

struct KeychainCredentialVaultTests {
    @Test func createsAppPrivateItemWithDeviceOnlyProtectionAndNoCloudSync() throws {
        let client = MockSecurityItems()
        let data = Data("test-only-payload".utf8)
        try KeychainCredentialVault(client: client).write(data)
        let item = try #require(client.state.use { $0.additions.first })
        #expect(item[kSecClass as String] as? String == kSecClassGenericPassword as String)
        #expect(item[kSecAttrService as String] as? String == "com.xicampus.credentials.v1")
        #expect(item[kSecAttrAccount as String] as? String == "teaching-system")
        #expect(item[kSecAttrSynchronizable as String] as? Bool == false)
        #expect(item[kSecAttrAccessible as String] as? String == kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly as String)
        #expect(item[kSecValueData as String] as? Data == data)
        #expect(item[kSecAttrAccessGroup as String] == nil)
        #if os(macOS)
        #expect(item[kSecUseDataProtectionKeychain as String] as? Bool == true)
        #endif
    }

    @Test func updatesInPlaceWithoutDeletingExistingPassword() throws {
        let client = MockSecurityItems()
        client.state.use { $0.updateStatuses = [errSecSuccess] }
        try KeychainCredentialVault(client: client).write(Data("test".utf8))
        #expect(client.state.use { $0.additions.isEmpty })
        #expect(client.state.use { $0.deletions } == 0)
    }

    @Test func duplicateInsertionRaceRetriesUpdateOnce() throws {
        let client = MockSecurityItems()
        client.state.use { $0.addStatus = errSecDuplicateItem; $0.updateStatuses = [errSecItemNotFound, errSecSuccess] }
        try KeychainCredentialVault(client: client).write(Data())
        #expect(client.state.use { $0.attributes.count } == 2)
        #expect(client.state.use { $0.additions.count } == 1)
    }

    @Test func deniedUpdateDoesNotDeleteOrAddFallbackPlaintext() {
        let client = MockSecurityItems()
        client.state.use { $0.updateStatuses = [errSecInteractionNotAllowed] }
        #expect(throws: CredentialStoreError.keychain(errSecInteractionNotAllowed)) {
            try KeychainCredentialVault(client: client).write(Data())
        }
        #expect(client.state.use { $0.additions.isEmpty })
        #expect(client.state.use { $0.deletions } == 0)
    }

    @Test func readRequestsOnlyOneAppItemAndDisallowsInteractiveAuthentication() throws {
        let client = MockSecurityItems()
        let data = Data("test-only".utf8)
        client.state.use { $0.data = data }
        #expect(try KeychainCredentialVault(client: client).read() == data)
        let query = try #require(client.state.use { $0.queries.first })
        #expect(query[kSecReturnData as String] as? Bool == true)
        #expect(query[kSecMatchLimit as String] as? String == kSecMatchLimitOne as String)
        let context = try #require(query[kSecUseAuthenticationContext as String] as? LAContext)
        #expect(context.interactionNotAllowed)
    }

    @Test func notFoundIsDifferentFromLockedKeychainAndDeletionIsIdempotent() throws {
        let client = MockSecurityItems()
        let vault = KeychainCredentialVault(client: client)
        client.state.use { $0.readStatus = errSecItemNotFound; $0.deleteStatus = errSecItemNotFound }
        #expect(try vault.read() == nil)
        try vault.delete()
        client.state.use { $0.readStatus = errSecInteractionNotAllowed; $0.deleteStatus = errSecAuthFailed }
        #expect(throws: CredentialStoreError.keychain(errSecInteractionNotAllowed)) { try vault.read() }
        #expect(throws: CredentialStoreError.keychain(errSecAuthFailed)) { try vault.delete() }
    }
}
#endif
