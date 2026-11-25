jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

jest.mock('react-native-webview', () => {
  const mockReact = jest.requireActual('react') as typeof import('react');
  const { View: mockView } = jest.requireActual('react-native') as typeof import('react-native');
  const MockWebView = mockReact.forwardRef(function MockWebView(
    props: Record<string, unknown>,
    ref: import('react').ForwardedRef<{ goBack: jest.Mock; reload: jest.Mock }>,
  ) {
    const methods = mockReact.useMemo(() => ({ goBack: jest.fn(), reload: jest.fn() }), []);
    mockReact.useImperativeHandle(ref, () => methods, [methods]);
    return mockReact.createElement(mockView, { testID: 'library-webview', ...props });
  });
  return { WebView: MockWebView, default: MockWebView };
});
