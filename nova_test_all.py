import requests
import json
import os

# Configuration
API_KEY = os.environ.get("AWS_BEDROCK_API_KEY", "your_api_key_here")
REGION = "us-east-1"
MODELS = [
    "amazon.nova-pro-v1:0",
    "amazon.nova-lite-v1:0",
    "amazon.nova-micro-v1:0"
]

def test_models():
    print(f"=== Testing Amazon Nova Models in {REGION} ===\n")
    
    for model_id in MODELS:
        print(f"Testing {model_id}...")
        url = f"https://bedrock-runtime.{REGION}.amazonaws.com/model/{model_id}/converse"
        
        payload = {
            "messages": [{"role": "user", "content": [{"text": "Hello"}]}],
            "inferenceConfig": {"maxTokens": 10}
        }
        
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {API_KEY}"
        }
        
        try:
            response = requests.post(url, headers=headers, json=payload)
            if response.status_code == 200:
                print(f"[SUCCESS] {model_id}")
            elif response.status_code == 403:
                print(f"[DENIED] {model_id}: Access Denied (Enable in AWS Console)")
            elif response.status_code == 429:
                print(f"[QUOTA] {model_id}: Quota Exceeded (Request increase)")
            else:
                print(f"[ERROR] {model_id}: Status {response.status_code}")
        except Exception as e:
            print(f"[EXCEPTION] {model_id}: {e}")
        print("-" * 30)

if __name__ == "__main__":
    test_models()
