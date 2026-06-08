# Stage III - Flask API Setup Guide

## Backend Setup (Python Flask)

### 1. Install Dependencies

Navigate to the `backend` folder and install the required packages:

```bash
cd backend
pip install -r requirements.txt
```

### 2. Run Flask Server

Start the Flask server on your local network:

```bash
flask run --host=0.0.0.0 --port=5000
```

You should see output like:
```
 * Running on http://0.0.0.0:5000
```

### 3. Find Your Computer's IP Address

You need to find your computer's local IP address to connect from your mobile device.

**Windows (PowerShell):**
```powershell
ipconfig
```
Look for "IPv4 Address" under your active network adapter (e.g., `192.168.x.x`)

**macOS/Linux:**
```bash
ifconfig
```
Look for `inet` address on your active network

## React Native Setup

### 1. Update API URL in HomeScreen

In `MobileApp/src/screens/HomeScreen.tsx`, find the `handleGetAssessment` function and update the `API_URL`:

```typescript
// Change this line with your computer's actual IP address
const API_URL = 'http://192.168.x.x:5000/assess';
```

**Example:** If your computer IP is `192.168.1.50`, use:
```typescript
const API_URL = 'http://192.168.1.50:5000/assess';
```

### 2. Test the Connection

1. Make sure both your computer and mobile device are on the **same WiFi network**
2. Add some blood sugar readings in the app
3. Tap the **"Get AI Assessment"** button
4. You should see a loading indicator, then the assessment results

## API Endpoint Documentation

### POST `/assess`

**Request:**
```json
{
  "readings": [120, 95, 210, 75, 180, 160, 140]
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "risk_level": "Moderate",
    "mean": 140.0,
    "std_dev": 45.3,
    "high_reading_percent": 28.6,
    "low_reading_percent": 14.3,
    "explanation": "High readings (28.6%) exceed safe threshold...",
    "recommendation": "Schedule an appointment with your healthcare provider soon..."
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": "Readings list cannot be empty"
}
```

## Risk Classification Logic

The Flask API classifies risk based on multiple factors:

| Factor | Threshold |
|--------|-----------|
| High Readings (>180) | > 30% |
| Low Readings (<70) | > 15% |
| Standard Deviation | > ±35 |
| Mean Glucose | > 180 or < 70 |

**Risk Levels:**
- **Low**: 0-1 risk factors
- **Moderate**: 2 risk factors
- **High**: 3+ risk factors

## Troubleshooting

### "Unable to connect to the assessment service"
- ✅ Flask server is running
- ✅ Correct IP address in HomeScreen.tsx
- ✅ Both devices on same WiFi network
- ✅ Port 5000 is not blocked by firewall

### Test with cURL (from your computer)

```bash
curl -X POST http://localhost:5000/assess \
  -H "Content-Type: application/json" \
  -d '{"readings": [120, 95, 210, 75, 180]}'
```

### Test API Health

```bash
curl http://192.168.x.x:5000/health
```

Should return: `{"status": "ok"}`

## Files Reference

**Backend:**
- `backend/app.py` - Main Flask application with `/assess` endpoint
- `backend/requirements.txt` - Python dependencies

**Frontend:**
- `MobileApp/src/screens/HomeScreen.tsx` - Updated with assessment button
- `MobileApp/src/components/AssessmentModal.tsx` - Modal for displaying results
- `MobileApp/src/styles/HomeStyles.ts` - Added modal styles
