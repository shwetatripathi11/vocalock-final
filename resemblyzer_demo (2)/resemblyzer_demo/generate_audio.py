# install gTTS: pip install gTTS
from gtts import gTTS

# Generate audio for two dummy voices
tts1 = gTTS("Hello, my name is Harshita. I love coding.", lang='en')
tts1.save("test1.wav")

tts2 = gTTS("Hi, I am Harshita. I enjoy machine learning.", lang='en')
tts2.save("test2.wav")
