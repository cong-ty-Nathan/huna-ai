type PayPalAccessTokenResponse = {
    access_token: string;
};

export const paypalEnvironment =
    process.env.PAYPAL_ENV === "live" ? "live" : "sandbox";

const apiBase =
    paypalEnvironment === "live"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com";

export async function getPayPalAccessToken() {
    const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
        throw new Error("PayPal server credentials are not configured");
    }

    const response = await fetch(`${apiBase}/v1/oauth2/token`, {
        method: "POST",
        headers: {
            Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
        cache: "no-store",
    });

    const payload = await response.json() as Partial<PayPalAccessTokenResponse> & {
        error_description?: string;
    };
    if (!response.ok || !payload.access_token) {
        throw new Error(payload.error_description || "Could not authenticate with PayPal");
    }

    return payload.access_token;
}

export async function paypalRequest<T>(
    path: string,
    accessToken: string,
    options: {
        method?: "GET" | "POST";
        body?: unknown;
        requestId?: string;
    } = {},
) {
    const response = await fetch(`${apiBase}${path}`, {
        method: options.method ?? "GET",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...(options.requestId ? { "PayPal-Request-Id": options.requestId } : {}),
        },
        ...(options.body ? { body: JSON.stringify(options.body) } : {}),
        cache: "no-store",
    });
    const payload = await response.json() as T & { message?: string; name?: string };
    if (!response.ok) {
        throw new Error(payload.message || payload.name || `PayPal request failed (${response.status})`);
    }
    return payload;
}
