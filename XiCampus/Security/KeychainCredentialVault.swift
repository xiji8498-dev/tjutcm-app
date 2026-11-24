import Foundation
#if canImport(Security)
import Security
import LocalAuthentication

/// Synchronous calls stay off MainActor, behind CredentialStore's actor.
protocol SecurityItemOperating: Sendable {
    func copyMatching(_ query: [String: Any]) -> (OSStatus, AnyObject?)
    func add(_ attributes: [String: Any]) -> OSStatus
    func update(_ query: [String: Any], attributes: [String: Any]) -> OSStatus
    func delete(_ query: [String: Any]) -> OSStatus
}

struct SystemSecurityItems: SecurityItemOperating {
    func copyMatching(_ query: [String: Any]) -> (OSStatus, AnyObject?) {
        var result: CFTypeRef?
        let status = SecItemCopyMatching(query as CFDictionary, &result)
        return (status, result)
    }
    func add(_ attributes: [String: Any]) -> OSStatus { SecItemAdd(attributes as CFDictionary, nil) }
    func update(_ query: [String: Any], attributes: [String: Any]) -> OSStatus {
        SecItemUpdate(query as CFDictionary, attributes as CFDictionary)
    }
    func delete(_ query: [String: Any]) -> OSStatus { SecItemDelete(query as CFDictionary) }
}

struct KeychainCredentialVault: CredentialVault {
    private let client: any SecurityItemOperating
    init(client: any SecurityItemOperating = SystemSecurityItems()) { self.client = client }

    private var identity: [String: Any] {
        var query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: "com.xicampus.credentials.v1",
            // Real account and password are both inside the encrypted value.
            kSecAttrAccount as String: "teaching-system",
            kSecAttrSynchronizable as String: false
        ]
        #if os(macOS)
        query[kSecUseDataProtectionKeychain as String] = true
        #endif
        return query
    }

    private var matchingQuery: [String: Any] {
        var query = identity
        // Background preparation must report unavailable credentials, not prompt.
        let context = LAContext()
        context.interactionNotAllowed = true
        query[kSecUseAuthenticationContext as String] = context
        return query
    }

    func read() throws -> Data? {
        var query = matchingQuery
        query[kSecReturnData as String] = true
        query[kSecMatchLimit as String] = kSecMatchLimitOne
        let (status, value) = client.copyMatching(query)
        if status == errSecItemNotFound { return nil }
        guard status == errSecSuccess else { throw CredentialStoreError.keychain(status) }
        guard let data = value as? Data else { throw CredentialStoreError.invalidStoredData }
        return data
    }

    func write(_ data: Data) throws {
        let attributes: [String: Any] = [
            kSecValueData as String: data,
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        ]
        var status = client.update(matchingQuery, attributes: attributes)
        if status == errSecItemNotFound {
            var item = identity
            item.merge(attributes) { _, new in new }
            status = client.add(item)
            // A second store instance may have inserted the item meanwhile.
            if status == errSecDuplicateItem { status = client.update(matchingQuery, attributes: attributes) }
        }
        guard status == errSecSuccess else { throw CredentialStoreError.keychain(status) }
    }

    func delete() throws {
        let status = client.delete(matchingQuery)
        guard status == errSecSuccess || status == errSecItemNotFound else {
            throw CredentialStoreError.keychain(status)
        }
    }
}
#else
struct KeychainCredentialVault: CredentialVault {
    func read() throws -> Data? { throw CredentialStoreError.unsupportedPlatform }
    func write(_ data: Data) throws { throw CredentialStoreError.unsupportedPlatform }
    func delete() throws { throw CredentialStoreError.unsupportedPlatform }
}
#endif
