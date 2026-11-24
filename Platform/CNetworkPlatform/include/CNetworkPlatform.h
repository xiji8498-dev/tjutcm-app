#ifndef XI_NETWORK_PLATFORM_H
#define XI_NETWORK_PLATFORM_H

typedef struct XiNetworkWatch XiNetworkWatch;
typedef void (*XiNetworkCallback)(void *context);
XiNetworkWatch *xi_network_watch_start(XiNetworkCallback callback, void *context);
/* Returns 1 only after cancellation has completed, so context can be released. */
int xi_network_watch_stop(XiNetworkWatch *watch);

#endif
