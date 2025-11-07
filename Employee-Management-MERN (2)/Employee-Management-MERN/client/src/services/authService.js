export const signupUser = async (formData) => {
  const response = await fetch('http://localhost:8000/signup', {
    method: 'POST',
    body: formData
  });
  return response.json();
};

export const loginUser = async (formData) => {
  const response = await fetch('http://localhost:8000/login', {
    method: 'POST',
    body: formData
  });
  return response.json();
};
