# Stage III - Quick Testing Reference

## 1️⃣ Start Flask Server

**Terminal 1 - Flask API:**
```bash
cd backend
python -m venv venv
# On Windows
venv\Scripts\activate
# On macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
flask run --host=0.0.0.0 --port=5000
```

Output:
```
 * Running on http://0.0.0.0:5000
 * Debug mode: on
```

## 2️⃣ Get Your Computer's IP

**Windows (PowerShell):**
```powershell
ipconfig
```
Find IPv4 Address (e.g., `192.168.1.50`)

**macOS/Linux:**
```bash
ifconfig
```
Find inet address

## 3️⃣ Update React Native App

**File:** `MobileApp/src/screens/HomeScreen.tsx`

Find line ~189 in `handleGetAssessment()`:
```typescript
const API_URL = 'http://192.168.1.50:5000/assess';  // ← Update with YOUR IP
```

## 4️⃣ Test with cURL (Optional)

**Test Health Endpoint:**
```bash
curl http://192.168.1.50:5000/health
```
Expected: `{"status":"ok"}`

**Test Assessment:**
```bash
curl -X POST http://192.168.1.50:5000/assess \
  -H "Content-Type: application/json" \
  -d '{"readings": [120, 95, 210, 75, 180, 160, 140]}'
```

Expected response with risk level, statistics, explanation, and recommendation.

## 5️⃣ Run React Native App

**Terminal 2 - React Native:**
```bash
cd MobileApp
npm start

# Or directly run on Android
npm run android:short
```

## 6️⃣ Test in App

1. ✅ Add 5+ blood sugar readings in the app
2. ✅ Tap "Get AI Assessment" button
3. ✅ Should show loading spinner
4. ✅ Results modal displays with:
   - Risk level (colored: green/orange/red)
   - Mean and standard deviation
   - Percentages of high/low readings
   - Analysis explanation
   - Doctor recommendation

## 🎯 Expected Results

### Low Risk Example
```
Readings: [110, 115, 120, 125, 130]
- Low risk (all normal)
- Mean: ~120
- No high/low readings
- Recommendation: Continue current plan
```

### Moderate Risk Example
```
Readings: [95, 120, 185, 75, 140, 150, 160]
- Moderate risk (some high readings)
- Mean: ~132.9
- High: 14.3%, Low: 14.3%
- Recommendation: Schedule appointment
```

### High Risk Example
```
Readings: [60, 65, 210, 220, 250, 75, 85]
- High risk (many high & low readings)
- Mean: ~138.6
- High: 42.9%, Low: 28.6%
- Recommendation: Urgent doctor visit
```

## 🔧 Troubleshooting

### Connection Error
❌ Error: "Unable to connect to the assessment service"

✅ Solutions:
1. Flask server running? → Check Terminal 1
2. Correct IP in HomeScreen.tsx?
3. Both devices on same WiFi?
4. Port 5000 open? → Check firewall
5. Try: `http://127.0.0.1:5000` on same computer (emulator)

### Validation Error (400)
❌ "Readings list cannot be empty"

✅ Solution: Add readings in the app first

### Server Error (500)
❌ "Internal server error"

✅ Solutions:
1. Check Flask console for error details
2. Ensure numpy is installed: `pip install numpy`
3. Restart Flask server

## 📱 On Physical Device

When testing on a physical Android/iOS device:
1. Make sure phone and computer are on same WiFi
2. Use computer's local IP (e.g., `192.168.x.x`), NOT localhost
3. Test connection: `ping 192.168.x.x` on phone's browser
4. Update API URL with that IP

## 📊 API Response Format

```json
{
  "success": true,
  "data": {
    "risk_level": "Moderate",
    "mean": 130.5,
    "std_dev": 45.3,
    "high_reading_percent": 25.0,
    "low_reading_percent": 10.0,
    "explanation": "High readings (25.0%) exceed safe threshold. Consider adjusting...",
    "recommendation": "Schedule an appointment with your healthcare provider soon..."
  }
}
```

## 🚀 Files Reference

| File | Purpose |
|------|---------|
| `backend/app.py` | Flask server with `/assess` endpoint |
| `backend/requirements.txt` | Python dependencies |
| `MobileApp/src/screens/HomeScreen.tsx` | Assessment button & API integration |
| `MobileApp/src/components/AssessmentModal.tsx` | Results modal display |
| `MobileApp/src/styles/HomeStyles.ts` | Modal styling |
| `STAGE_III_SETUP.md` | Detailed setup guide |

---

✨ **Everything is ready to test! Follow steps 1-6 to get started.**
