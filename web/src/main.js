import './style.css'
import * as ort from 'onnxruntime-web';

// --- 1. Master List of Symptoms and Diseases ---
const SYMPTOMS = [
    'itching', 'skin_rash', 'nodal_skin_eruptions', 'continuous_sneezing', 'shivering', 'chills', 'joint_pain', 
    'stomach_pain', 'acidity', 'ulcers_on_tongue', 'muscle_wasting', 'vomiting', 'burning_micturition', 'spotting_ urination', 
    'fatigue', 'weight_gain', 'anxiety', 'cold_hands_and_feets', 'mood_swings', 'weight_loss', 'restlessness', 'lethargy', 
    'patches_in_throat', 'irregular_sugar_level', 'cough', 'high_fever', 'sunken_eyes', 'breathlessness', 'sweating', 
    'dehydration', 'indigestion', 'headache', 'yellowish_skin', 'dark_urine', 'nausea', 'loss_of_appetite', 
    'pain_behind_the_eyes', 'back_pain', 'constipation', 'abdominal_pain', 'diarrhoea', 'mild_fever', 'yellow_urine', 
    'yellowing_of_eyes', 'acute_liver_failure', 'fluid_overload', 'swelling_of_stomach', 'swelled_lymph_nodes', 'malaise', 
    'blurred_and_distorted_vision', 'phlegm', 'throat_irritation', 'redness_of_eyes', 'sinus_pressure', 'runny_nose', 
    'congestion', 'chest_pain', 'weakness_in_limbs', 'fast_heart_rate', 'pain_during_bowel_movements', 'pain_in_anal_region', 
    'bloody_stool', 'irritation_in_anus', 'neck_pain', 'dizziness', 'cramps', 'bruising', 'obesity', 'swollen_legs', 
    'swollen_blood_vessels', 'puffy_face_and_eyes', 'enlarged_thyroid', 'brittle_nails', 'swollen_extremeties', 
    'excessive_hunger', 'extra_marital_contacts', 'drying_and_tingling_lips', 'slurred_speech', 'knee_pain', 'hip_joint_pain', 
    'muscle_weakness', 'stiff_neck', 'swelling_joints', 'movement_stiffness', 'spinning_movements', 'loss_of_balance', 
    'unsteadiness', 'weakness_of_one_body_side', 'loss_of_smell', 'bladder_discomfort', 'foul_smell_of urine', 
    'continuous_feel_of_urine', 'passage_of_gases', 'internal_itching', 'toxic_look_(typhos)', 'depression', 'irritability', 
    'muscle_pain', 'altered_sensorium', 'red_spots_over_body', 'belly_pain', 'abnormal_menstruation', 'dischromic _patches', 
    'watering_from_eyes', 'increased_appetite', 'polyuria', 'family_history', 'mucoid_sputum', 'rusty_sputum', 
    'lack_of_concentration', 'visual_disturbances', 'receiving_blood_transfusion', 'receiving_unsterile_injections', 'coma', 
    'stomach_bleeding', 'distention_of_abdomen', 'history_of_alcohol_consumption', 'fluid_overload.1', 'blood_in_sputum', 
    'prominent_veins_on_calf', 'palpitations', 'painful_walking', 'pus_filled_pimples', 'blackheads', 'scurring', 
    'skin_peeling', 'silver_like_dusting', 'small_dents_in_nails', 'inflammatory_nails', 'blister', 'red_sore_around_nose', 
    'yellow_crust_ooze'
];

// Need a way to map predictions to output labels... in python it returns string labels automatically!
// For ONNX, skl2onnx embeds the classes. The output is usually `output_label` [N] and `output_probability` List of map.

// --- State ---
let selectedSymptoms = new Set();
let currentSession = null;
let currentModelFile = 'decision_tree.onnx';

// --- DOM Elements ---
const container = document.getElementById('symptom-container');
const searchInput = document.getElementById('symptom-search');
const clearBtn = document.getElementById('clear-btn');
const predictBtn = document.getElementById('predict-btn');
const modelSelect = document.getElementById('model-selector');
const resultText = document.getElementById('prediction-text');
const resultModelWrap = document.getElementById('prediction-model-used');
const errorEl = document.getElementById('error-message');
const spinner = document.getElementById('loading-spinner');

// Make symptoms list pretty ("yellow_crust_ooze" -> "Yellow crust ooze")
const formatName = (str) => {
    return str.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

// --- Initialization ---
function init() {
    renderSymptoms(SYMPTOMS);
    setupEventListeners();
    loadModel(currentModelFile);
}

// Ensure WebAssembly uses relative paths when deployed from Vite
// In dev it uses node_modules, in production Vite will serve them from root if we copy them or bundle them.
// A simpler robust way for SPA is just letting ORT find it automatically in the same folder as the bundle.
ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/";

async function loadModel(filename) {
    try {
        console.log(`Loading model ${filename}...`);
        
        // Use relative path so it works locally AND on GitHub Pages subdirectories
        const url = `./models/${filename}`;
        
        currentSession = await ort.InferenceSession.create(url, { executionProviders: ['wasm'] });
        console.log("Model loaded successfully.");
        errorEl.classList.add('hidden');
        checkCanPredict();
    } catch (e) {
        console.error("Error loading ONNX model", e);
        showError(`Failed to load AI model. Please ensure ${filename} exists in public/models/. Cannot run in-browser inference.`);
    }
}

// --- UI Logic ---
function renderSymptoms(listToRender) {
    container.innerHTML = '';
    
    listToRender.forEach((sym, index) => {
        const isSelected = selectedSymptoms.has(sym);
        
        const label = document.createElement('label');
        label.className = `chip ${isSelected ? 'selected' : ''}`;
        
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.value = sym;
        input.checked = isSelected;
        
        input.addEventListener('change', (e) => {
            if (e.target.checked) {
                selectedSymptoms.add(sym);
                label.classList.add('selected');
            } else {
                selectedSymptoms.delete(sym);
                label.classList.remove('selected');
            }
            checkCanPredict();
        });

        label.appendChild(input);
        label.appendChild(document.createTextNode(formatName(sym)));
        container.appendChild(label);
    });
}

function checkCanPredict() {
    predictBtn.disabled = selectedSymptoms.size === 0 || currentSession === null;
}

function showError(msg) {
    errorEl.textContent = msg;
    errorEl.classList.remove('hidden');
}

// --- Event Listeners ---
function setupEventListeners() {
    // Search
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = SYMPTOMS.filter(s => s.toLowerCase().includes(term) || formatName(s).toLowerCase().includes(term));
        renderSymptoms(filtered);
    });

    // Clear
    clearBtn.addEventListener('click', () => {
        selectedSymptoms.clear();
        searchInput.value = '';
        renderSymptoms(SYMPTOMS);
        checkCanPredict();
        
        // Reset results UI
        resultText.textContent = "Select symptoms to see a prediction";
        resultText.className = "prediction-text";
        resultModelWrap.classList.add('hidden');
    });

    // Change Model
    modelSelect.addEventListener('change', (e) => {
        currentModelFile = e.target.value + '.onnx';
        loadModel(currentModelFile);
    });

    // Predict
    predictBtn.addEventListener('click', runInference);
}

// --- ONNX Inference Logic ---
async function runInference() {
    if (!currentSession) return;
    
    try {
        // Prepare UI
        predictBtn.disabled = true;
        spinner.classList.remove('hidden');
        resultText.classList.add('hidden');
        resultModelWrap.classList.add('hidden');
        errorEl.classList.add('hidden');
        
        // 1. Convert Set to 132-length Array of Float32
        const inputVector = new Float32Array(132);
        SYMPTOMS.forEach((sym, idx) => {
            inputVector[idx] = selectedSymptoms.has(sym) ? 1.0 : 0.0;
        });

        // 2. Create the ONNX Tensor
        // Shape is [1, 132] because we only pass 1 human record at a time
        const tensor = new ort.Tensor('float32', inputVector, [1, 132]);
        
        // 3. Feed it to Session
        // The input node name defined in convert_sklearn in export_onnx.py is 'float_input'
        const feeds = { float_input: tensor };
        
        // 4. Run execution!
        const results = await currentSession.run(feeds);
        console.log("ONNX Results:", results);
        
        let predictionLabel = "Error Processing Label";
        if (results.output_label && results.output_label.data) {
            predictionLabel = results.output_label.data[0];
        } else if (results.label && results.label.data) {
            // Because we used zipmap=false, it uses the key 'label'
            // ONNX runtime string tensors represent data as flat arrays or sometimes bigint
            predictionLabel = results.label.data[0];
            
            // Safety check if BigInt array or typed array
            if (typeof predictionLabel === 'bigint') {
                predictionLabel = predictionLabel.toString();
            }
        } else if (results.output_label) {
             console.log("Output Label:", results.output_label);
             predictionLabel = "Type Issue with results";
        }
        
        // Update UI
        setTimeout(() => {
            spinner.classList.add('hidden');
            resultText.classList.remove('hidden');
            resultText.textContent = predictionLabel;
            resultText.className = "prediction-text has-result";
            
            resultModelWrap.querySelector('span').textContent = modelSelect.options[modelSelect.selectedIndex].text;
            resultModelWrap.classList.remove('hidden');
            checkCanPredict();
        }, 300); // Tiny artificial delay to feel like the ML model is "thinking"

    } catch (e) {
        console.error("Inference Error:", e);
        spinner.classList.add('hidden');
        resultText.classList.remove('hidden');
        showError("An error occurred trying to predict.");
        checkCanPredict();
    }
}

// Start
init();
