import requests

# Test Flask /embed endpoint
url = 'http://127.0.0.1:7001/embed'
file_path = r'C:\Users\harsh\Downloads\resemblyzer_demo\resemblyzer_demo\voices\Recording.wav'

with open(file_path, 'rb') as f:
    files = {'voiceSample': ('Recording.wav', f, 'audio/wav')}
    response = requests.post(url, files=files)
    
print("Status Code:", response.status_code)
print("Response:", response.json())
