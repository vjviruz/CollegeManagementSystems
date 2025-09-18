import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/contexts/auth-context";
import { GraduationCap, User, Users, Settings, Eye, EyeOff } from "lucide-react";

type AuthMode = 'signin' | 'signup';
type Role = 'student' | 'faculty' | 'admin';

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [selectedRole, setSelectedRole] = useState<Role>('student');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    department: '',
    confirmPassword: '',
    rememberMe: false,
    agreeToTerms: false
  });

  const { login, signup } = useAuth();

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'signin') {
        await login(formData.email, formData.password, selectedRole);
      } else {
        if (formData.password !== formData.confirmPassword) {
          throw new Error("Passwords don't match");
        }
        await signup({
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          firstName: formData.firstName,
          lastName: formData.lastName,
          role: selectedRole,
          department: formData.department
        });
      }
    } catch (error) {
      console.error('Auth error:', error);
    } finally {
      setLoading(false);
    }
  };

  const roleIcons = {
    student: User,
    faculty: Users,
    admin: Settings
  };

  const roleLabels = {
    student: 'Student',
    faculty: 'Faculty',
    admin: 'Admin'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-accent relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-32 h-32 bg-white rounded-full"></div>
        <div className="absolute top-40 right-32 w-24 h-24 bg-white rounded-lg rotate-45"></div>
        <div className="absolute bottom-32 left-32 w-28 h-28 bg-white rounded-full"></div>
        <div className="absolute bottom-20 right-20 w-20 h-20 bg-white rounded-lg rotate-12"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full">
          {/* Logo and Branding */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4">
              <GraduationCap className="text-2xl text-primary" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">EduCloud</h1>
            <p className="text-white/80">College Management System</p>
          </div>

          {/* Authentication Form Card */}
          <Card className="backdrop-blur-sm shadow-2xl">
            <CardContent className="pt-6">
              {/* Tab Navigation */}
              <div className="flex mb-6 bg-muted rounded-lg p-1">
                <Button
                  variant={mode === 'signin' ? 'default' : 'ghost'}
                  className="flex-1 text-sm"
                  onClick={() => setMode('signin')}
                  data-testid="button-signin-tab"
                >
                  Sign In
                </Button>
                <Button
                  variant={mode === 'signup' ? 'default' : 'ghost'}
                  className="flex-1 text-sm"
                  onClick={() => setMode('signup')}
                  data-testid="button-signup-tab"
                >
                  Sign Up
                </Button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'signin' && (
                  <>
                    {/* Role Selection */}
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Select Role</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['student', 'faculty', 'admin'] as Role[]).map((role) => {
                          const Icon = roleIcons[role];
                          return (
                            <Button
                              key={role}
                              type="button"
                              variant={selectedRole === role ? 'default' : 'outline'}
                              className="p-3 h-auto flex flex-col space-y-1"
                              onClick={() => setSelectedRole(role)}
                              data-testid={`button-role-${role}`}
                            >
                              <Icon size={20} />
                              <span className="text-xs">{roleLabels[role]}</span>
                            </Button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="email" className="text-sm font-medium mb-2 block">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        required
                        data-testid="input-email"
                      />
                    </div>

                    <div>
                      <Label htmlFor="password" className="text-sm font-medium mb-2 block">Password</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Enter your password"
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          required
                          data-testid="input-password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 h-auto p-0 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                          data-testid="button-toggle-password"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="remember"
                          checked={formData.rememberMe}
                          onCheckedChange={(checked) => handleInputChange('rememberMe', checked as boolean)}
                          data-testid="checkbox-remember"
                        />
                        <Label htmlFor="remember" className="text-sm text-muted-foreground">Remember me</Label>
                      </div>
                      <Button variant="link" className="text-sm h-auto p-0" data-testid="link-forgot-password">
                        Forgot password?
                      </Button>
                    </div>
                  </>
                )}

                {mode === 'signup' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName" className="text-sm font-medium mb-2 block">First Name</Label>
                        <Input
                          id="firstName"
                          type="text"
                          placeholder="John"
                          value={formData.firstName}
                          onChange={(e) => handleInputChange('firstName', e.target.value)}
                          required
                          data-testid="input-first-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName" className="text-sm font-medium mb-2 block">Last Name</Label>
                        <Input
                          id="lastName"
                          type="text"
                          placeholder="Doe"
                          value={formData.lastName}
                          onChange={(e) => handleInputChange('lastName', e.target.value)}
                          required
                          data-testid="input-last-name"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="signupEmail" className="text-sm font-medium mb-2 block">Email</Label>
                      <Input
                        id="signupEmail"
                        type="email"
                        placeholder="john.doe@university.edu"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        required
                        data-testid="input-signup-email"
                      />
                    </div>

                    <div>
                      <Label htmlFor="signupRole" className="text-sm font-medium mb-2 block">Role</Label>
                      <Select value={selectedRole} onValueChange={(value: Role) => setSelectedRole(value)}>
                        <SelectTrigger data-testid="select-role">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="student">Student</SelectItem>
                          <SelectItem value="faculty">Faculty</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="department" className="text-sm font-medium mb-2 block">Department</Label>
                      <Select value={formData.department} onValueChange={(value) => handleInputChange('department', value)}>
                        <SelectTrigger data-testid="select-department">
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Computer Science">Computer Science</SelectItem>
                          <SelectItem value="Engineering">Engineering</SelectItem>
                          <SelectItem value="Business">Business</SelectItem>
                          <SelectItem value="Arts & Sciences">Arts & Sciences</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="signupPassword" className="text-sm font-medium mb-2 block">Password</Label>
                      <div className="relative">
                        <Input
                          id="signupPassword"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Create a strong password"
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          required
                          data-testid="input-signup-password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 h-auto p-0 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                          data-testid="button-toggle-signup-password"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </Button>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="confirmPassword" className="text-sm font-medium mb-2 block">Confirm Password</Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="Confirm your password"
                          value={formData.confirmPassword}
                          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                          required
                          data-testid="input-confirm-password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 h-auto p-0 hover:bg-transparent"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          data-testid="button-toggle-confirm-password"
                        >
                          {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="terms"
                        checked={formData.agreeToTerms}
                        onCheckedChange={(checked) => handleInputChange('agreeToTerms', checked as boolean)}
                        data-testid="checkbox-terms"
                      />
                      <Label htmlFor="terms" className="text-sm text-muted-foreground">
                        I agree to the <Button variant="link" className="h-auto p-0 text-primary">Terms and Conditions</Button>
                      </Label>
                    </div>
                  </>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loading || (mode === 'signup' && !formData.agreeToTerms)}
                  data-testid={`button-${mode}`}
                >
                  {loading ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
