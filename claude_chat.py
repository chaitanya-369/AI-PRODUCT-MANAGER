import requests
import json
import sys
import os

# Configuration
API_KEY = os.environ.get("AWS_BEDROCK_API_KEY", "your_api_key_here")
REGION = "us-east-1"
# Using the Cross-Region Inference Profile for Claude 4.5 Sonnet
MODEL_ID = "us.anthropic.claude-sonnet-4-5-20250929-v1:0"
URL = f"https://bedrock-runtime.{REGION}.amazonaws.com/model/{MODEL_ID}/converse"

def chat():
    print(f"\n=== Talking to Claude 4.5 Sonnet ({REGION}) ===")
    print("Type 'exit' to stop the chat.\n")
    
    messages = []
    
    # Optional: Add a system prompt to give Claude a personality
    system_prompts = [{"text": "You are a helpful and expert AI assistant powered by Claude 4.5 Sonnet on AWS Bedrock."}]
    
    while True:
        try:
            user_input = input("You: ")
            if not user_input.strip():
                continue
            if user_input.lower() in ['exit', 'quit']:
                print("Goodbye!")
                break
                
            messages.append({
                "role": "user",
                "content": [{"text": user_input}]
            })
            
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {API_KEY}"
            }
            
            payload = {
                "messages": messages,
                "system": system_prompts,
                "inferenceConfig": {
                    "maxTokens": 2048,
                    "temperature": 0.7
                }
            }
            
            response = requests.post(URL, headers=headers, json=payload)
            
            # Check for common errors
            if response.status_code == 403:
                print(f"\nError: Access Denied. Please ensure 'Model Access' is enabled for Claude 4.5 Sonnet in your AWS Console ({REGION}).")
                break
            elif response.status_code == 429:
                print("\nError: Rate Limit/Quota exceeded. Please wait for AWS to approve your quota increase request.")
                break
            
            response.raise_for_status()
            
            result = response.json()
            output_text = result['output']['message']['content'][0]['text']
            
            print(f"\nClaude: {output_text}\n")
            
            # Keep history
            messages.append({
                "role": "assistant",
                "content": [{"text": output_text}]
            })
            
        except KeyboardInterrupt:
            print("\nGoodbye!")
            break
        except Exception as e:
            print(f"\nError: {e}")
            if hasattr(e, 'response') and e.response is not None:
                print(f"Details: {e.response.text}")

if __name__ == "__main__":
    chat()
