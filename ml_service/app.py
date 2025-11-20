from flask import Flask, request, jsonify
import torch
import numpy as np
from model import CNNLSTM
from sklearn.preprocessing import StandardScaler

app = Flask(__name__)

# --- Model Loading ---
INPUT_FEATURES = 5  # Must match training
SEQ_LEN = 1         # Must match training
MODEL_PATH = "fraud_model.pth"

# Load the model
model = CNNLSTM(input_features=INPUT_FEATURES, sequence_len=SEQ_LEN)
model.load_state_dict(torch.load(MODEL_PATH))
model.eval()  # Set to evaluation mode

scaler = StandardScaler()
dummy_data = np.random.rand(10, INPUT_FEATURES) 
scaler.fit(dummy_data)

print("--- ML Model Loaded. Flask server starting... ---")

@app.route('/predict', methods=['POST'])
def predict_fraud():
    try:
        data = request.get_json()
        
        features = [
            data.get('price', 0),
            data.get('quantity', 0),
            data.get('deliveryTime', 0), 
            data.get('employeeSalesCount', 0), 
            data.get('category', 0) 
        ]

        scaled_features = scaler.transform(np.array(features).reshape(1, -1))
        
        input_tensor = torch.tensor(scaled_features, dtype=torch.float32).reshape(1, SEQ_LEN, INPUT_FEATURES)

        with torch.no_grad():
            prediction = model(input_tensor)
        
        prob = prediction.item()
        is_fraud = bool(prob > 0.7) 

        return jsonify({
            'is_fraud': is_fraud,
            'fraud_probability': prob
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Runs on port 5001 to avoid conflict with React (3000) and Node (5000)
    app.run(port=5001, debug=True)