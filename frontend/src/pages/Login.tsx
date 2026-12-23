import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/Button';
import { Input, Label, FormGroup, ErrorText } from '../components/Input';
import { API } from '../utils/api';
import { saveSession, type AuthSession, type AuthUser } from '../utils/auth';

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const Container = styled.div`
  min-height: 100vh;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #0f0f1a 100%);
`;

const BackgroundGlow = styled.div`
  position: absolute;
  top: 10%;
  left: 20%;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.3) 0%, transparent 70%);
  border-radius: 50%;
  filter: blur(60px);
  pointer-events: none;
`;

const BackgroundGlow2 = styled.div`
  position: absolute;
  bottom: 20%;
  right: 15%;
  width: 350px;
  height: 350px;
  background: radial-gradient(circle, rgba(139, 92, 246, 0.25) 0%, transparent 70%);
  border-radius: 50%;
  filter: blur(60px);
  pointer-events: none;
`;

const FormCard = styled.div`
  background: rgba(30, 30, 50, 0.8);
  backdrop-filter: blur(20px);
  padding: 3rem;
  border-radius: 24px;
  border: 1px solid rgba(99, 102, 241, 0.2);
  width: 100%;
  max-width: 420px;
  position: relative;
  z-index: 1;
  animation: ${fadeIn} 0.6s ease-out;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
`;

const Title = styled.h1`
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  text-align: center;
  color: white;
`;

const Subtitle = styled.p`
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 2rem;
  text-align: center;
  font-size: 0.95rem;
`;

const FooterText = styled.p`
  text-align: center;
  margin-top: 1.5rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.9rem;

  a {
    color: #6366f1;
    font-weight: 600;

    &:hover {
      text-decoration: underline;
    }
  }
`;

const PasswordWrapper = styled.div`
  position: relative;

  input {
    padding-right: 3rem;
  }
`;

const ToggleButton = styled.button`
  position: absolute;
  top: 50%;
  right: 0.75rem;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem;

  &:hover {
    color: #e2e8f0;
  }
`;

const FormError = styled(ErrorText)`
  margin-top: 0;
  margin-bottom: 1rem;
`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

interface FormData {
  username: string;
  password: string;
}

export const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    username: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const response = await fetch(API.auth.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username.trim(),
          password: formData.password,
        }),
      });

      if (response.status === 401) {
        setError('Invalid username or password');
        return;
      }
      if (response.status !== 200) {
        setError('Could not log in. Please try again.');
        return;
      }

      const payload: unknown = await response.json();
      if (!isRecord(payload) || typeof payload.access_token !== 'string') {
        setError('Could not log in. Please try again.');
        return;
      }

      const userRecord = isRecord(payload.user) ? payload.user : null;
      if (
        !userRecord ||
        typeof userRecord.id !== 'number' ||
        typeof userRecord.username !== 'string'
      ) {
        setError('Could not log in. Please try again.');
        return;
      }

      const user: AuthUser = {
        id: userRecord.id,
        username: userRecord.username,
        name: typeof userRecord.name === 'string' ? userRecord.name : '',
        lastname: typeof userRecord.lastname === 'string' ? userRecord.lastname : '',
        birth_date: typeof userRecord.birth_date === 'string' ? userRecord.birth_date : '',
        email: typeof userRecord.email === 'string' ? userRecord.email : '',
      };

      const session: AuthSession = {
        access_token: payload.access_token,
        token_type: typeof payload.token_type === 'string' ? payload.token_type : 'bearer',
        expires_in: typeof payload.expires_in === 'number' ? payload.expires_in : 0,
        user,
      };
      saveSession(session);
      navigate('/dashboard');
    } catch {
      setError('Could not log in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container>
      <BackgroundGlow />
      <BackgroundGlow2 />
      <FormCard>
        
        <Title>Welcome Back</Title>
        <Subtitle>Enter your credentials to continue learning</Subtitle>
        <form onSubmit={handleSubmit}>
          <FormGroup>
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              name="username"
              type="text"
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="password">Password</Label>
            <PasswordWrapper>
              <Input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <ToggleButton
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </ToggleButton>
            </PasswordWrapper>
          </FormGroup>
          {error && <FormError>{error}</FormError>}
          <Button type="submit" $fullWidth disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Login'}
          </Button>
        </form>
        <FooterText>
          Don't have an account? <Link to="/register">Create Account</Link>
        </FooterText>
      </FormCard>
    </Container>
  );
};
