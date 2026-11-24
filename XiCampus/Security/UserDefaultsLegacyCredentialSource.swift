import Foundation

/// No previous version in this repository stored plaintext credentials. These
/// explicit compatibility keys are read-only, never a new persistence format.
/// Do not scan unrelated preferences or another application's credentials.
public actor UserDefaultsLegacyCredentialSource: LegacyCredentialSource {
    public static let accountKey = "XiCampus.credentials.account"
    public static let passwordKey = "XiCampus.credentials.password"
    private let defaults: UserDefaults

    public init(suiteName: String? = nil) {
        defaults = suiteName.flatMap(UserDefaults.init(suiteName:)) ?? .standard
    }

    public func read() throws -> Credentials? {
        let account = defaults.object(forKey: Self.accountKey)
        let password = defaults.object(forKey: Self.passwordKey)
        if account == nil && password == nil { return nil }
        guard let account = account as? String, let password = password as? String else {
            throw CredentialStoreError.invalidLegacyData
        }
        let value = Credentials(account: account, password: password)
        guard value.isValid else { throw CredentialStoreError.invalidLegacyData }
        return value
    }

    public func remove(ifMatching credentials: Credentials) throws {
        guard let current = try read() else { return }
        guard current == credentials else { throw CredentialStoreError.legacyChanged }
        defaults.removeObject(forKey: Self.passwordKey)
        defaults.removeObject(forKey: Self.accountKey)
        guard defaults.object(forKey: Self.passwordKey) == nil,
              defaults.object(forKey: Self.accountKey) == nil else { throw CredentialStoreError.legacyChanged }
    }
}
