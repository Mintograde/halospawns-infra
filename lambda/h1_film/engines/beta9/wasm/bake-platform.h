/* Offline trust checks run sequentially in this WASM instance. */
typedef struct { unsigned long dwNumberOfProcessors; } SYSTEM_INFO;
static inline void GetSystemInfo(SYSTEM_INFO *info) { info->dwNumberOfProcessors = 1; }
