import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/Button';
import { Input, Label, FormGroup, ErrorText } from '../components/Input';
import { API } from '../utils/api';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const Container = styled.div`
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 2rem;
  position: relative;
  overflow-y: auto;
  background: radial-gradient(circle at center, #1a1a2e 0%, #0f0f1a 100%);
  
  &::-webkit-scrollbar { display: none; }
  -ms-overflow-style: none;
  scrollbar-width: none;
`;

const BackgroundGlow = styled.div`
  position: fixed; /* Fixed para que no se mueva si hacemos scroll */
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 80vmin;
  height: 80vmin;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 60%);
  filter: blur(60px);
  pointer-events: none;
`;

const FormWrapper = styled.div`
  /* Usamos margin auto en un flex container para centrar de forma segura con scroll */
  margin: auto; 
  width: 100%;
  max-width: 760px; /* Tarjeta mucho más ancha para el diseño en 2 columnas */
  position: relative;
  z-index: 1;
`;

const FormCard = styled.div`
  background: rgba(255, 255, 255, 0.02);
  backdrop-filter: blur(20px);
  padding: 3.5rem 4rem; /* Más espacio para respirar */
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  animation: ${fadeIn} 0.6s ease-out;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);

  @media (max-width: 640px) {
    padding: 2rem;
  }
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 2.5rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
  color: white;
  letter-spacing: -0.02em;
`;

const Subtitle = styled.p`
  color: #94a3b8;
  font-size: 1rem;
`;

/* EL SECRETO DEL DISEÑO PREMIUM: CSS Grid */
const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 1.5rem; /* Espacio solo horizontal, el vertical lo da el FormGroup */

  @media (max-width: 640px) {
    grid-template-columns: 1fr; /* Vuelve a 1 columna en móviles */
  }
`;

/* Para campos que deben ocupar todo el ancho (ej. Email) */
const FullWidth = styled.div`
  grid-column: 1 / -1;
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

const FooterText = styled.p`
  text-align: center;
  margin-top: 2rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.95rem;

  a {
    color: #6366f1;
    font-weight: 600;
    text-decoration: none;
    transition: color 0.2s;

    &:hover {
      color: #8b5cf6;
    }
  }
`;



type FieldName =
  | 'name'
  | 'lastname'
  | 'birthDate'
  | 'email'
  | 'username'
  | 'password'
  | 'confirmPassword';
type FieldErrors = Partial<Record<FieldName, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const getDetailMessage = (payload: unknown): string | null => {
  if (isRecord(payload) && typeof payload.detail === 'string' && payload.detail.trim() !== '') {
    return payload.detail;
  }
  return null;
};

const getValidationMessage = (payload: unknown): string => {
  if (isRecord(payload)) {
    if (typeof payload.detail === 'string' && payload.detail.trim() !== '') {
      return payload.detail;
    }
    if (Array.isArray(payload.detail)) {
      const messages = payload.detail
        .map((item) => (isRecord(item) && typeof item.msg === 'string' ? item.msg : null))
        .filter((msg): msg is string => msg !== null);
      if (messages.length > 0) {
        return messages.join('. ');
      }
    }
  }
  return 'Please check the form fields and try again.';
};

export const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '', lastname: '', birthDate: '', email: '', username: '', password: '', confirmPassword: '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const field = e.target.name as FieldName;
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setFormError('');
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (formData.username.trim().length < 8) {
      next.username = 'Username must be at least 8 characters';
    }
    if (formData.email.trim() === '') {
      next.email = 'Email is required';
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      next.email = 'Please enter a valid email address';
    }
    if (formData.password.length < 8) {
      next.password = 'Password must be at least 8 characters';
    }
    if (formData.confirmPassword !== formData.password) {
      next.confirmPassword = 'Passwords do not match';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(API.auth.register, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          lastname: formData.lastname,
          birth_date: formData.birthDate,
          email: formData.email,
          username: formData.username.trim(),
          password: formData.password,
          confirm_password: formData.confirmPassword,
        }),
      });

      if (response.status === 201) {
        navigate('/login');
        return;
      }

      const payload: unknown = await response.json().catch(() => null);

      if (response.status === 409) {
        setFormError(getDetailMessage(payload) ?? 'Username already in use');
        return;
      }
      if (response.status === 422) {
        setFormError(getValidationMessage(payload));
        return;
      }
      setFormError('Could not create the account. Please try again.');
    } catch {
      setFormError('Could not create the account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container>
      <BackgroundGlow />
      <FormWrapper>
        
        <FormCard>
          <Header>
            <Title>Create Account</Title>
            <Subtitle>Join CodeEnglish and start your journey</Subtitle>
          </Header>
          <form onSubmit={handleSubmit}>
            <FormGrid>
              <FormGroup>
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" type="text" placeholder="John" value={formData.name} onChange={handleChange} required />
              </FormGroup>
              <FormGroup>
                <Label htmlFor="lastname">Lastname</Label>
                <Input id="lastname" name="lastname" type="text" placeholder="Doe" value={formData.lastname} onChange={handleChange} required />
              </FormGroup>
              
              <FormGroup>
                <Label htmlFor="username">Username</Label>
                <Input id="username" name="username" type="text" placeholder="johndoe" value={formData.username} onChange={handleChange} required />
                {errors.username && <ErrorText>{errors.username}</ErrorText>}
              </FormGroup>
              <FormGroup>
                <Label htmlFor="birthDate">Date of Birth</Label>
                <Input id="birthDate" name="birthDate" type="date" value={formData.birthDate} onChange={handleChange} required />
              </FormGroup>

              <FullWidth>
                <FormGroup>
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" name="email" type="email" placeholder="john@example.com" value={formData.email} onChange={handleChange} required />
                  {errors.email && <ErrorText>{errors.email}</ErrorText>}
                </FormGroup>
              </FullWidth>

              <FormGroup>
                <Label htmlFor="password">Password</Label>
                <PasswordWrapper>
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a strong password"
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
                {errors.password && <ErrorText>{errors.password}</ErrorText>}
              </FormGroup>
              <FormGroup>
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <PasswordWrapper>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                  <ToggleButton
                    type="button"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </ToggleButton>
                </PasswordWrapper>
                {errors.confirmPassword && <ErrorText>{errors.confirmPassword}</ErrorText>}
              </FormGroup>
            </FormGrid>

            {formError && <FormError>{formError}</FormError>}

            <Button type="submit" $fullWidth disabled={isSubmitting} style={{ marginTop: '1rem' }}>
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>
          <FooterText>
            Already have an account? <Link to="/login">Log in here</Link>
          </FooterText>
        </FormCard>
      </FormWrapper>
    </Container>
  );
};
