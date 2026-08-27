# Campus Pulse IoT backend

Run the API from this folder:

```powershell
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

`SIMULATION_MODE=true` seeds a persistent SQLite database (`campus_pulse.db`) and immediately supports the presentation demo. API docs are at `http://127.0.0.1:8000/docs`.

For physical devices set `SIMULATION_MODE=false`, configure the HiveMQ TLS values in `.env`, run the SQL migration in `supabase/migrations/001_smart_campus.sql`, and use `smart-campus/{building}/{floor}/{room}/{telemetry|occupancy|power|appliances|command|ack|heartbeat|status}`. Device posts must include `X-Device-Token`, matching `DEVICE_AUTH_SECRET`. Commands retain desired and actual state separately; actual state is changed only by ACK.

Telemetry example:

```json
{"device_id":"ESP32-A104","occupancy":0,"temperature":26.2,"humidity":58,"voltage":230,"current":0.87,"power_w":200,"energy_kwh":12.42,"relays":{"light":true,"fan":true,"ac":false}}
```

The recommendation endpoint uses deterministic local rules and requires no cloud or paid AI service.

Safely check configured production connections (no credentials are printed):

```powershell
python -m backend.healthcheck
```

## Deployment

Render start command:

```text
uvicorn main:app --host 0.0.0.0 --port $PORT
```

On Render, set `VERCEL_FRONTEND_URL` to the Vercel deployment origin (for example
`https://your-project.vercel.app`). It is appended to `ALLOWED_ORIGINS`, whose
default retains the local development origins. Alternatively, set the full
comma-separated `ALLOWED_ORIGINS` list yourself. Configure the normal backend
variables from `.env.example` only on Render; do not put any of those secrets in
Vercel.

On Vercel, set the public `CAMPUS_PULSE_API_URL` environment variable to the
Render API origin, for example `https://your-api.onrender.com` (without a trailing
slash). The Vercel build writes that public value to `runtime-config.js`; it never
copies backend environment variables or secrets to the frontend. Locally,
`runtime-config.js` falls back to `http://127.0.0.1:8000`.
