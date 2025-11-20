import torch
import torch.nn as nn

# This is a basic placeholder model.
# In a real project, you'd define the features (e.g., 5 features)
# and sequence length (e.g., look at 10 past transactions).
# For this student project, we'll keep it simple.

class CNNLSTM(nn.Module):
    def __init__(self, input_features=5, sequence_len=1, hidden_dim=50, num_layers=1):
        super(CNNLSTM, self).__init__()
        
        self.features = input_features
        self.seq_len = sequence_len
        
        # Simple CNN layer to extract features
        self.conv1d = nn.Conv1d(in_channels=input_features, out_channels=32, kernel_size=1)
        self.relu = nn.ReLU()
        
        # LSTM layer
        self.lstm = nn.LSTM(
            input_size=32, 
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True
        )
        
        # Fully connected layer
        self.fc = nn.Linear(hidden_dim, 1)
        self.sigmoid = nn.Sigmoid()

    def forward(self, x):
        # x shape: [batch_size, seq_len, features]
        
        # We need to permute for Conv1D: [batch_size, features, seq_len]
        if x.dim() < 3:
            # Handle single prediction: [features] -> [1, 1, features]
            x = x.unsqueeze(0).unsqueeze(0)
        
        # Adjust for [batch_size, seq_len, features] input
        if x.shape[1] != self.seq_len or x.shape[2] != self.features:
             # Simple case: just use the features as-is [batch_size, features]
             # This is a simplification for a single-entry prediction
             x = x.view(-1, self.seq_len, self.features) # [batch_size, 1, 5]

        x = x.permute(0, 2, 1) # [batch_size, 5, 1]
        
        conv_out = self.relu(self.conv1d(x)) # [batch_size, 32, 1]
        
        # Permute back for LSTM: [batch_size, seq_len, features_out]
        conv_out = conv_out.permute(0, 2, 1) # [batch_size, 1, 32]
        
        lstm_out, _ = self.lstm(conv_out)
        
        # Get the last time step
        last_hidden_state = lstm_out[:, -1, :]
        
        out = self.fc(last_hidden_state)
        out = self.sigmoid(out)
        
        return out