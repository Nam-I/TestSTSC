require("dotenv").config();
const axios = require("axios");

const token = process.env.ST_TOKEN;
const deviceId = process.env.ST_DEVICE_ID;

if (!token) throw new Error("Missing ST_TOKEN in .env");
if (!deviceId) throw new Error("Missing ST_DEVICE_ID in .env");

const client = axios.create({
    baseURL: "https://api.smartthings.com/v1",
    headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
    },
    timeout: 10000,
});

async function getSwitchStatus() {
    const { data } = await client.get(`/devices/${deviceId}/status`);
    return data?.components?.main?.switch?.switch?.value; // "on" | "off"
}

async function setSwitch(command /* on|off */) {
    await client.post(`/devices/${deviceId}/commands`, {
        commands: [{ component: "main", capability: "switch", command }],
    });
}

(async () => {
    const before = await getSwitchStatus();
    console.log("before:", before);

    if (before !== "on" && before !== "off") {
        throw new Error(`Unexpected switch status: ${before}`);
    }

    const next = before === "on" ? "off" : "on";
    await setSwitch(next);

    const after = await getSwitchStatus();
    console.log("after:", after);
})().catch((e) => {
    const status = e.response?.status;
    const body = e.response?.data;
    console.error(status ? `HTTP ${status}` : e.message);
    if (body) console.error(JSON.stringify(body, null, 2));
    process.exit(1);
});