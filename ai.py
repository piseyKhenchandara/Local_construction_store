from google import genai

client = genai.Client(api_key="AQ.Ab8RN6I2ndn7pJNopsJKJVSsx0aJYTaVzS6FZmBxnAgwduh5cA")
r = client.models.generate_content(
    model="gemini-3.5-flash-lite",
    contents="Say hello",
)
print(r.text)