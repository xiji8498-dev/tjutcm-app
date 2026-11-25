import * as Linking from 'expo-linking';
import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import { useAppTheme, type AppTheme } from '@/theme/useAppTheme';

export const LIBRARY_RESERVATION_URL = 'http://yuyue.tjutcm.edu.cn/';

function safeBrowserUrl(candidate: string | undefined): string {
  if (!candidate) return LIBRARY_RESERVATION_URL;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return `${parsed.origin}${parsed.pathname}`;
    }
  } catch {
    // 忽略异常地址，回退到固定入口地址。
  }
  return LIBRARY_RESERVATION_URL;
}

/**
 * 图书馆座位预约内嵌网页：
 * - 依据 library/SUMMARY.md 实测记录，yuyue.tjutcm.edu.cn 需直连校园网 Wi-Fi 才能访问，尚未捕获到登录 DOM，因此仅保留手动登录并通过 Cookie 持久化免去重复登录，不盲猜自动填表选择器。
 */
type ExtraWebViewProps = unknown;

export function LibraryView() {
  const theme = useAppTheme(), styles = useMemo(() => makeStyles(theme), [theme]);
  const webViewRef = useRef<WebView<ExtraWebViewProps>>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [currentUrl, setCurrentUrl] = useState(LIBRARY_RESERVATION_URL);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  function handleNavigationChange(state: WebViewNavigation) {
    setCanGoBack(Boolean(state.canGoBack));
    if (state.url) setCurrentUrl(safeBrowserUrl(state.url));
  }

  function handleBack() {
    if (canGoBack) webViewRef.current?.goBack();
  }

  function handleReload() {
    setLoadFailed(false);
    if (webViewRef.current) {
      webViewRef.current.reload();
    } else {
      setReloadNonce((value) => value + 1);
    }
  }

  async function handleOpenSafari() {
    try {
      await Linking.openURL(safeBrowserUrl(currentUrl));
    } catch {
      // 外部打开失败不泄漏 URL 参数。
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <Text accessibilityRole="header" style={styles.title}>图书馆座位预约</Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="返回"
            accessibilityState={{ disabled: !canGoBack }}
            disabled={!canGoBack}
            onPress={handleBack}
            style={[styles.toolButton, !canGoBack && styles.disabled]}
          >
            <Text style={styles.toolText}>返回</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="刷新"
            onPress={handleReload}
            style={styles.toolButton}
          >
            <Text style={styles.toolText}>刷新</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="在 Safari 打开"
            onPress={() => { void handleOpenSafari(); }}
            style={[styles.toolButton, styles.safariButton]}
          >
            <Text style={styles.safariText}>在 Safari 打开</Text>
          </Pressable>
        </View>
      </View>

      {Platform.OS === 'web' ? (
        <View style={styles.fallback}>
          <Text style={styles.fallbackTitle}>请在手机或模拟器中使用内嵌预约页</Text>
          <Text style={styles.fallbackText}>
            当前为桌面浏览器预览环境，内嵌网页需在 iOS 模拟器、Expo Go 或真机中运行；连接学校校园网 Wi-Fi 后也可点击上方“在 Safari 打开”访问。
          </Text>
        </View>
      ) : (
        <View style={styles.webContainer}>
          <WebView<ExtraWebViewProps>
            key={reloadNonce}
            ref={webViewRef}
            source={{ uri: LIBRARY_RESERVATION_URL }}
            sharedCookiesEnabled={true}
            thirdPartyCookiesEnabled={true}
            domStorageEnabled={true}
            incognito={false}
            startInLoadingState={true}
            onNavigationStateChange={handleNavigationChange}
            onLoadStart={() => setLoadFailed(false)}
            onError={() => setLoadFailed(true)}
            renderLoading={() => (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator color={theme.accent} />
                <Text style={styles.loadingText}>正在连接图书馆预约系统…</Text>
              </View>
            )}
            style={styles.webview}
          />
          {loadFailed ? (
            <View accessibilityRole="alert" style={styles.errorOverlay}>
              <Text style={styles.fallbackTitle}>无法打开图书馆预约页面</Text>
              <Text style={styles.fallbackText}>
                请确认设备已连接学校校园网 Wi-Fi（部分环境下仅连学校 VPN 可能无法访问该站点），连接后点击“刷新”重试，或点击“在 Safari 打开”检查网络。
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="重新加载图书馆页面"
                onPress={handleReload}
                style={styles.retryButton}
              >
                <Text style={styles.retryText}>重新加载</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const makeStyles = (theme: AppTheme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  toolbar: { paddingHorizontal: 16, paddingVertical: 10, gap: 8, backgroundColor: theme.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.line },
  title: { color: theme.text, fontSize: 17, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  toolButton: { minHeight: 40, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: theme.inputBorder, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center' },
  safariButton: { borderColor: theme.accent, backgroundColor: theme.accentSurface },
  toolText: { color: theme.text, fontSize: 14, fontWeight: '600' },
  safariText: { color: theme.accent, fontSize: 14, fontWeight: '600' },
  disabled: { opacity: 0.4 },
  webContainer: { flex: 1, position: 'relative' },
  webview: { flex: 1, backgroundColor: theme.surface },
  loadingOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: theme.background },
  loadingText: { color: theme.muted, fontSize: 14 },
  errorOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, padding: 24, justifyContent: 'center', gap: 14, backgroundColor: theme.background },
  fallback: { flex: 1, padding: 24, gap: 12 },
  fallbackTitle: { color: theme.text, fontSize: 20, fontWeight: '700' },
  fallbackText: { color: theme.secondary, fontSize: 15, lineHeight: 23 },
  retryButton: { alignSelf: 'flex-start', minHeight: 46, paddingHorizontal: 20, borderRadius: 8, backgroundColor: theme.button, alignItems: 'center', justifyContent: 'center' },
  retryText: { color: theme.buttonText, fontSize: 16, fontWeight: '600' },
});
