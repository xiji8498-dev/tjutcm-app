#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."

test_flags=(--disable-xctest --cache-path .build/cache --config-path .build/config
    --security-path .build/security -Xswiftc -module-cache-path -Xswiftc .build/ModuleCache)

if [[ "$(uname -s)" == Darwin ]]; then
    developer_dir="$(xcode-select -p)"
    framework_dir="$developer_dir/Library/Developer/Frameworks"
    # The CLT distribution omits XCTest and the optional Testing/Foundation
    # cross-import overlay. All assertions use core Swift Testing APIs.
    # Full Xcode needs no workaround; do not change app build settings.
    if [[ "$developer_dir" == */CommandLineTools && -d "$framework_dir/Testing.framework" ]]; then
        test_flags+=(-Xswiftc -F -Xswiftc "$framework_dir"
            -Xswiftc -plugin-path -Xswiftc "$developer_dir/usr/lib/swift/host/plugins/testing"
            -Xswiftc -Xfrontend -Xswiftc -disable-cross-import-overlays
            -Xlinker -F -Xlinker "$framework_dir"
            -Xlinker -rpath -Xlinker "$framework_dir")
    fi
fi

exec swift test "${test_flags[@]}" "$@"
