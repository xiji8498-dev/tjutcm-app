#include "CNetworkPlatform.h"
#ifdef _WIN32
#ifndef _WIN32_WINNT
#define _WIN32_WINNT 0x0600
#endif
#include <winsock2.h>
#include <windows.h>
#include <iphlpapi.h>
#include <netioapi.h>
#include <stdlib.h>

struct XiNetworkWatch {
    HANDLE handle;
    XiNetworkCallback callback;
    void *context;
};

static VOID CALLBACK xi_changed(PVOID context, PMIB_IPINTERFACE_ROW row, MIB_NOTIFICATION_TYPE type) {
    (void)row;
    (void)type;
    XiNetworkWatch *watch = context;
    /* Swift forwards this to its actor; it never cancels from this callback. */
    watch->callback(watch->context);
}

XiNetworkWatch *xi_network_watch_start(XiNetworkCallback callback, void *context) {
    XiNetworkWatch *watch = calloc(1, sizeof(*watch));
    if (!watch) return NULL;
    watch->callback = callback;
    watch->context = context;
    if (NotifyIpInterfaceChange(AF_UNSPEC, xi_changed, watch, FALSE, &watch->handle) != NO_ERROR) {
        free(watch);
        return NULL;
    }
    return watch;
}

int xi_network_watch_stop(XiNetworkWatch *watch) {
    if (!watch) return 1;
    if (CancelMibChangeNotify2(watch->handle) != NO_ERROR) return 0;
    free(watch);
    return 1;
}
#else
struct XiNetworkWatch { int unused; };
XiNetworkWatch *xi_network_watch_start(XiNetworkCallback callback, void *context) {
    (void)callback;
    (void)context;
    return 0;
}
int xi_network_watch_stop(XiNetworkWatch *watch) { (void)watch; return 1; }
#endif
