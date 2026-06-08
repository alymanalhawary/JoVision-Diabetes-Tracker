"""
JoVision Diabetes Tracker - AI Risk Assessment API
Flask backend for calculating blood sugar risk levels
"""

from flask import Flask, request, jsonify
import numpy as np

app = Flask(__name__)

# Risk assessment thresholds
RISK_THRESHOLDS = {
    'high_reading': 180,      # mg/dL - High threshold
    'low_reading': 70,        # mg/dL - Low threshold
    'high_std_dev': 35,       # Standard deviation threshold
    'high_reading_percent': 30,  # % of readings above high threshold
    'low_reading_percent': 15,   # % of readings below low threshold
}


def assess_risk(readings):
    """
    Calculate risk level based on statistical analysis of readings.
    
    Returns:
        dict: {
            'risk_level': 'Low' | 'Moderate' | 'High',
            'mean': float,
            'std_dev': float,
            'high_reading_percent': float,
            'low_reading_percent': float,
            'explanation': str,
            'recommendation': str
        }
    """
    readings_array = np.array(readings, dtype=float)
    
    mean = np.mean(readings_array)
    std_dev = np.std(readings_array)
    
    high_count = np.sum(readings_array > RISK_THRESHOLDS['high_reading'])
    low_count = np.sum(readings_array < RISK_THRESHOLDS['low_reading'])
    
    high_reading_percent = (high_count / len(readings)) * 100
    low_reading_percent = (low_count / len(readings)) * 100
    
    # Determine risk level based on criteria
    risk_factors = 0
    risk_details = []
    
    # Factor 1: High readings
    if high_reading_percent > RISK_THRESHOLDS['high_reading_percent']:
        risk_factors += 1
        risk_details.append(
            f"High readings ({high_reading_percent:.1f}%) exceed safe threshold"
        )
    
    # Factor 2: Low readings
    if low_reading_percent > RISK_THRESHOLDS['low_reading_percent']:
        risk_factors += 1
        risk_details.append(
            f"Low readings ({low_reading_percent:.1f}%) indicate hypoglycemia risk"
        )
    
    # Factor 3: High variability
    if std_dev > RISK_THRESHOLDS['high_std_dev']:
        risk_factors += 1
        risk_details.append(
            f"High variability (±{std_dev:.1f}) shows unstable glucose control"
        )
    
    # Factor 4: Mean glucose level
    if mean > 180:
        risk_factors += 1
        risk_details.append(
            f"Average reading ({mean:.1f}) is above target range"
        )
    elif mean < 70:
        risk_factors += 1
        risk_details.append(
            f"Average reading ({mean:.1f}) is below safe minimum"
        )
    
    # Classify risk level
    if risk_factors >= 3:
        risk_level = 'High'
        recommendation = (
            'Schedule an urgent appointment with your healthcare provider. '
            'Consider adjusting your medication or lifestyle immediately.'
        )
    elif risk_factors >= 2:
        risk_level = 'Moderate'
        recommendation = (
            'Schedule an appointment with your healthcare provider soon. '
            'Monitor your readings closely and document patterns.'
        )
    else:
        risk_level = 'Low'
        recommendation = (
            'Continue your current management plan. '
            'Maintain regular monitoring and healthy lifestyle habits.'
        )
    
    explanation = ' '.join(risk_details) if risk_details else (
        'Your glucose readings show stable patterns with good control.'
    )
    
    return {
        'risk': risk_level,
        'mean': round(mean, 1),
        'std_dev': round(std_dev, 1),
        'high_reading_percent': round(high_reading_percent, 1),
        'low_reading_percent': round(low_reading_percent, 1),
        'explanation': explanation,
        'recommendation': recommendation,
    }


@app.route('/assess', methods=['POST'])
def assess():
    """
    POST endpoint for risk assessment.
    
    Expected request body:
    {
        "readings": [120, 95, 210, 75, 180, ...]
    }
    
    Returns:
    {
        "success": true,
        "data": {
            "risk_level": "Moderate",
            "mean": 130.5,
            "std_dev": 45.3,
            "high_reading_percent": 25.0,
            "low_reading_percent": 10.0,
            "explanation": "...",
            "recommendation": "..."
        }
    }
    
    Or error response:
    {
        "success": false,
        "error": "error message"
    }
    """
    try:
        data = request.get_json()
        
        # Validate request
        if not data:
            return jsonify({
                'success': False,
                'error': 'Request body must be JSON'
            }), 400
        
        readings = data.get('readings')
        
        # Check if readings exist and is a list
        if readings is None:
            return jsonify({
                'success': False,
                'error': 'Missing "readings" field in request body'
            }), 400
        
        if not isinstance(readings, list):
            return jsonify({
                'success': False,
                'error': '"readings" must be a list'
            }), 400
        
        if len(readings) == 0:
            return jsonify({
                'success': False,
                'error': 'Readings list cannot be empty'
            }), 400
        
        # Validate all readings are numeric
        try:
            numeric_readings = [float(r) for r in readings]
        except (ValueError, TypeError):
            return jsonify({
                'success': False,
                'error': 'All readings must be numeric values'
            }), 400
        
        # Perform risk assessment
        assessment = assess_risk(numeric_readings)
        
        return jsonify(assessment), 200
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Internal server error: {str(e)}'
        }), 500


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok'}), 200


if __name__ == '__main__':
    # Run with: flask run --host=0.0.0.0 --port=5000
    app.run(debug=True, host='0.0.0.0', port=5000)
