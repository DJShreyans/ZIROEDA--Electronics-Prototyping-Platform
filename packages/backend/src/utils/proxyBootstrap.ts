
export const initProxy = async () => {
    // 1. Check if we are in a restricted environment (has proxy vars)
    // We check for both standard lower case and upper case env vars generally used for proxies
    const hasProxy = process.env.HTTP_PROXY || process.env.HTTPS_PROXY || process.env.http_proxy || process.env.https_proxy;

    if (hasProxy) {
        console.log(`🛡️ Network: Restricted Mode detected. Injecting Proxy...`);
        try {
            // 2. Dynamically import global-agent to avoid crashing if it's missing in Production (where it's not needed)
            const { bootstrap } = await import('global-agent');

            // 3. Bootstrap global-agent to intercept ALL fetches
            bootstrap();

            // 4. Log for debugging
            console.log(`✅ Proxy Active: ${process.env.HTTPS_PROXY || process.env.https_proxy || 'Proxy Set'}`);
        } catch (error) {
            console.warn(`⚠️ Network: Proxy variables found but 'global-agent' package is missing. Proxy NOT active.`, error);
        }
    } else {
        // console.log(`☁️ Network: Open Mode (Cloud/Direct). No proxy needed.`);
    }
};

