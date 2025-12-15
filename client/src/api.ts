const API_URL = 'http://localhost:3000/api';

export const api = {
    get: async (path: string, params: Record<string, any> = {}) => {
        const url = new URL(API_URL + path);
        Object.keys(params).forEach(key => params[key] !== undefined && url.searchParams.append(key, params[key]));
        const res = await fetch(url.toString());
        if (!res.ok) throw new Error(await res.text());
        return res.json();
    },
    post: async (path: string, body: any = {}) => {
        const res = await fetch(API_URL + path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        if (!res.ok) {
            const text = await res.text();
            try {
                const json = JSON.parse(text);
                throw new Error(json.error || text);
            } catch (e) {
                throw new Error(text);
            }
        }
        return res.json();
    },
    put: async (path: string, body: any = {}) => {
        const res = await fetch(API_URL + path, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        if (!res.ok) {
            const text = await res.text();
            try {
                const json = JSON.parse(text);
                throw new Error(json.error || text);
            } catch (e) {
                throw new Error(text);
            }
        }
        return res.json();
    }
};
