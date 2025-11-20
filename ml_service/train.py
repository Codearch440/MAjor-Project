import pandas as pd
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from model import CNNLSTM
import joblib 

print("--- Starting REAL Model Training on DataCoSupplyChainDataset.csv ---")


try:
    df = pd.read_csv('./dataset/DataCoSupplyChainDataset.csv', encoding='latin1')
    print(f"Dataset loaded. Shape: {df.shape}")
except FileNotFoundError:
    print("Error: DataCoSupplyChainDataset.csv not found in ./dataset/ folder.")
    exit()


features = [
    'Days for shipping (real)',
    'Days for shipment (scheduled)',
    'Order Item Discount Rate',
    'Benefit per order',
    'Product Price'
]

df['fraud'] = ((df['Late_delivery_risk'] == 1) | (df['Order Status'] == 'SUSPECTED_FRAUD')).astype(int)


df[features] = df[features].fillna(0)

X = df[features].values
y = df['fraud'].values


X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)


scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)


SEQ_LEN = 1
INPUT_FEATURES = len(features)

X_train_reshaped = X_train_scaled.reshape(-1, SEQ_LEN, INPUT_FEATURES)
X_test_reshaped = X_test_scaled.reshape(-1, SEQ_LEN, INPUT_FEATURES)


X_train_tensor = torch.tensor(X_train_reshaped, dtype=torch.float32)
y_train_tensor = torch.tensor(y_train, dtype=torch.float32).view(-1, 1)
X_test_tensor = torch.tensor(X_test_reshaped, dtype=torch.float32)
y_test_tensor = torch.tensor(y_test, dtype=torch.float32).view(-1, 1)


batch_size = 64
train_dataset = TensorDataset(X_train_tensor, y_train_tensor)
test_dataset = TensorDataset(X_test_tensor, y_test_tensor)
train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
test_loader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False)

print(f"Data prepared. Training on {len(X_train_tensor)} samples.")


model = CNNLSTM(input_features=INPUT_FEATURES, sequence_len=SEQ_LEN)
criterion = nn.BCELoss() 
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)


num_epochs = 15 

for epoch in range(num_epochs):
    model.train()
    for batch_X, batch_y in train_loader:
        
        optimizer.zero_grad()
        outputs = model(batch_X)
        loss = criterion(outputs, batch_y)
        loss.backward()
        optimizer.step()
    
    print(f"Epoch [{epoch+1}/{num_epochs}], Loss: {loss.item():.4f}")

# --- 5. Evaluate Model ---
model.eval()
with torch.no_grad():
    correct = 0
    total = 0
    for batch_X, batch_y in test_loader:
        outputs = model(batch_X)
        predicted = (outputs > 0.5).float()
        total += batch_y.size(0)
        correct += (predicted == batch_y).sum().item()

    accuracy = 100 * correct / total
    print(f"Test Accuracy: {accuracy:.2f}%")

# --- 6. Save Model and Scaler ---
MODEL_PATH = "fraud_model.pth"
SCALER_PATH = "scaler.joblib"

torch.save(model.state_dict(), MODEL_PATH)
joblib.dump(scaler, SCALER_PATH)

print(f"--- REAL Model saved to {MODEL_PATH} ---")
print(f"--- Scaler saved to {SCALER_PATH} ---")

if __name__ == "__main__":
    pass