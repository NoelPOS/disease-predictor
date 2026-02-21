import onnx
from skl2onnx import convert_sklearn
from skl2onnx.common.data_types import FloatTensorType
from joblib import load
import os

model_names = ['mnb', 'decision_tree', 'random_forest', 'gradient_boost']

# Specify where to read models and where to save ONNX files
input_dir = "./saved_model"
output_dir = "./web/public/models"

# Ensure output directory exists
os.makedirs(output_dir, exist_ok=True)

print(f"Exporting models from {input_dir} to {output_dir}")

# The model takes in 132 features (symptoms). We specify this as the initial input type.
# We use FloatTensorType with shape [None, 132], where None means dynamic batch size.
initial_type = [('float_input', FloatTensorType([None, 132]))]

for model_name in model_names:
    model_path = os.path.join(input_dir, f"{model_name}.joblib")
    onnx_path = os.path.join(output_dir, f"{model_name}.onnx")
    
    if not os.path.exists(model_path):
        print(f"Skipping {model_name} (Not found in {model_path})")
        continue

    print(f"Converting {model_name}...")
    
    try:
        # Load the trained sklearn model
        clf = load(model_path)
        
        # Convert it to ONNX. We MUST disable zipmap for browser inference, 
        # otherwise Javascript receives a weird list of Maps instead of a Tensor.
        options = {id(clf): {'zipmap': False}}
        onx = convert_sklearn(clf, initial_types=initial_type, target_opset=12, options=options)
        
        # Save the ONNX model to disk
        with open(onnx_path, "wb") as f:
            f.write(onx.SerializeToString())
            
        print(f"  -> Saved to {onnx_path}")
    except Exception as e:
        print(f"  -> Error converting {model_name}: {e}")

print("Done exporting models!")
