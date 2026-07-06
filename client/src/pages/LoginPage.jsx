import React, { useState, useEffect } from "react";
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Input,
  Button,
  Flex,
  Field,
  Spinner,
  Checkbox,
} from "@chakra-ui/react";
import {
  LogIn,
  UserPlus,
  Lock,
  User,
  Eye,
  EyeOff,
  Warehouse,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Package,
  Users,
  Factory,
  ShieldAlert,
  ReceiptText,
} from "lucide-react";
import { useStore } from "../store/useStore";
import { api } from "../api/api";
import { Toaster, toaster } from "../components/ui/toaster";
import dashboardMockup from "../assets/dashboard_mockup.png";
import inventoryMockup from "../assets/inventory_mockup.png";
import productionMockup from "../assets/production_mockup.png";

const slides = [
  {
    subtitle: "ALL-IN-ONE BUSINESS MANAGEMENT",
    title: (
      <>
        Manage{" "}
        <span
          style={{
            background: "linear-gradient(to right, #B17CFF, #E2ADFF)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Smarter.
        </span>
        <br />
        Grow{" "}
        <span
          style={{
            background: "linear-gradient(to right, #B17CFF, #E2ADFF)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Faster.
        </span>
      </>
    ),
    description:
      "Track sales, manage inventory, monitor employees, and optimize operations — all in one place.",
    image: dashboardMockup,
    features: [
      {
        icon: TrendingUp,
        title: "Real-time Insights",
        text: "Get real-time analytics and reports to make smarter business decisions.",
      },
      {
        icon: Package,
        title: "Inventory Control",
        text: "Keep track of stock levels and never run out of essentials.",
      },
    ],
  },
  {
    subtitle: "SMART INVENTORY & SUPPLIES",
    title: (
      <>
        Control{" "}
        <span
          style={{
            background: "linear-gradient(to right, #B17CFF, #E2ADFF)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Stock.
        </span>
        <br />
        Optimize{" "}
        <span
          style={{
            background: "linear-gradient(to right, #B17CFF, #E2ADFF)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Spend.
        </span>
      </>
    ),
    description:
      "Check current stock, manage purchase receipts, track suppliers, and get low-stock alerts instantly.",
    image: inventoryMockup,
    features: [
      {
        icon: ReceiptText,
        title: "Order Tracking",
        text: "Streamline purchases, monitor vendor delivery, and track expenses.",
      },
      {
        icon: ShieldAlert,
        title: "Low-Stock Alerts",
        text: "Automated warnings when raw materials fall below safety levels.",
      },
    ],
  },
  {
    subtitle: "EFFICIENT WORKFLOW OPERATIONS",
    title: (
      <>
        Track{" "}
        <span
          style={{
            background: "linear-gradient(to right, #B17CFF, #E2ADFF)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Runs.
        </span>
        <br />
        Boost{" "}
        <span
          style={{
            background: "linear-gradient(to right, #B17CFF, #E2ADFF)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Output.
        </span>
      </>
    ),
    description:
      "Create and execute recipe templates, assign tasks to workers, and track operations logs easily.",
    image: productionMockup,
    features: [
      {
        icon: Factory,
        title: "Production runs",
        text: "Create batches from custom recipes and monitor status in real-time.",
      },
      {
        icon: Users,
        title: "Worker tracking",
        text: "Record worker attendance, assign tasks, and calculate wages automatically.",
      },
    ],
  },
];

export default function LoginPage() {
  const { login } = useStore();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isHovered]);

  const handlePrevSlide = (e) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNextSlide = (e) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const handleCredentialResponse = async (response) => {
    setIsLoading(true);
    try {
      const data = await api.googleLogin({ credential: response.credential });
      login(data.token, data.user);
      toaster.create({
        title: "Authentication Successful",
        description: `Welcome back to EzBiz, ${data.user.username}!`,
        type: "success",
      });
    } catch (err) {
      toaster.create({
        title: "Google Authentication Failed",
        description: err.message || "Failed to verify Google token.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTraditionalSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toaster.create({
        title: "Validation Error",
        description: "Please fill in all fields.",
        type: "error",
      });
      return;
    }

    if (isRegister && password !== confirmPassword) {
      toaster.create({
        title: "Validation Error",
        description: "Passwords do not match.",
        type: "error",
      });
      return;
    }

    setIsLoading(true);
    try {
      if (isRegister) {
        const data = await api.register({ username, password });
        login(data.token, data.user);
        toaster.create({
          title: "Account Created",
          description: `Welcome to EzBiz, ${data.user.username}!`,
          type: "success",
        });
      } else {
        const data = await api.login({ username, password });
        login(data.token, data.user);
        toaster.create({
          title: "Login Successful",
          description: `Welcome back, ${data.user.username}!`,
          type: "success",
        });
      }
    } catch (err) {
      toaster.create({
        title: "Authentication Failed",
        description: err.message || "Invalid credentials.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initializeGoogleSignIn = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id:
            import.meta.env.VITE_GOOGLE_CLIENT_ID ||
            "972239272304-dummyclientid12345.apps.googleusercontent.com",
          callback: handleCredentialResponse,
        });

        const loginBtn = document.getElementById("google-signin-btn-login");
        if (loginBtn) {
          window.google.accounts.id.renderButton(loginBtn, {
            theme: "outline",
            size: "large",
            width: "360",
            text: "signin_with",
          });
        }

        const registerBtn = document.getElementById(
          "google-signin-btn-register",
        );
        if (registerBtn) {
          window.google.accounts.id.renderButton(registerBtn, {
            theme: "outline",
            size: "large",
            width: "360",
            text: "signup_with",
          });
        }
      }
    };

    if (window.google) {
      initializeGoogleSignIn();
    } else {
      const interval = setInterval(() => {
        if (window.google) {
          initializeGoogleSignIn();
          clearInterval(interval);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isRegister]);

  return (
    <Flex
      minH="100vh"
      w="full"
      align="center"
      justify="center"
      bg="gray.100"
      p="4"
    >
      <Toaster />

      {/* Sliding Main Container */}
      <Box
        position="relative"
        w="full"
        maxW="1000px"
        h={{ base: "520px", md: "650px" }}
        bg="white"
        borderRadius="3xl"
        overflow="hidden"
        boxShadow="2xl"
        display="flex"
      >
        {/* ==================== LEFT/RIGHT SLIDING PANEL (IMAGE CARD) ==================== */}
        <Box
          position="absolute"
          top="0"
          bottom="0"
          left="0"
          w="50%"
          p="4"
          zIndex="10"
          transform={isRegister ? "translateX(100%)" : "translateX(0)"}
          transition="transform 0.6s cubic-bezier(0.76, 0, 0.24, 1)"
          display={{ base: "none", md: "block" }}
        >
          <Box
            w="full"
            h="full"
            borderRadius="24px"
            bg="linear-gradient(135deg, #1B0F33 0%, #0E0720 100%)"
            position="relative"
            overflow="hidden"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Common Header: Logo / Brand */}
            <Flex
              position="absolute"
              top="8"
              left="8"
              zIndex="20"
              align="center"
              color="white"
            >
              <HStack gap="3" align="center">
                <Box
                  bg="rgba(255, 255, 255, 0.15)"
                  backdropFilter="blur(5px)"
                  p="2"
                  rounded="xl"
                >
                  <Warehouse size={20} color="white" />
                </Box>
                <Text fontWeight="black" letterSpacing="widest" fontSize="sm">
                  EZBIZ
                </Text>
              </HStack>
            </Flex>

            {/* Left navigation arrow */}
            <Box
              position="absolute"
              left="4"
              top="50%"
              transform="translateY(-50%)"
              zIndex="25"
              onClick={handlePrevSlide}
              cursor="pointer"
              bg="rgba(255, 255, 255, 0.08)"
              _hover={{ bg: "rgba(255, 255, 255, 0.18)" }}
              p="2.5"
              borderRadius="full"
              color="white"
              transition="all 0.2s"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <ChevronLeft size={16} />
            </Box>

            {/* Right navigation arrow */}
            <Box
              position="absolute"
              right="4"
              top="50%"
              transform="translateY(-50%)"
              zIndex="25"
              onClick={handleNextSlide}
              cursor="pointer"
              bg="rgba(255, 255, 255, 0.08)"
              _hover={{ bg: "rgba(255, 255, 255, 0.18)" }}
              p="2.5"
              borderRadius="full"
              color="white"
              transition="all 0.2s"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <ChevronRight size={16} />
            </Box>

            {/* Carousel Slides */}
            {slides.map((slide, index) => {
              const isActive = index === currentSlide;
              return (
                <Box
                  key={index}
                  position="absolute"
                  inset="0"
                  opacity={isActive ? 1 : 0}
                  transform={isActive ? "scale(1)" : "scale(0.95)"}
                  transition="opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)"
                  pointerEvents={isActive ? "auto" : "none"}
                  zIndex={isActive ? 10 : 5}
                  p="8"
                  pt="20"
                  pb="12"
                  display="flex"
                  flexDirection="column"
                  justifyContent="space-between"
                  h="full"
                  color="white"
                >
                  {/* Top Text content */}
                  <VStack align="start" gap="2.5" w="full">
                    <Text
                      fontSize="9px"
                      fontWeight="bold"
                      letterSpacing="2px"
                      color="purple.300"
                    >
                      ■ {slide.subtitle}
                    </Text>
                    <Heading
                      size="xl"
                      fontWeight="black"
                      lineHeight="1.15"
                      letterSpacing="tight"
                    >
                      {slide.title}
                    </Heading>
                    <Text fontSize="xs" opacity="0.8" lineHeight="relaxed">
                      {slide.description}
                    </Text>
                  </VStack>

                  {/* Middle: Mockup screenshot */}
                  <Box
                    w="full"
                    h="180px"
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                    my="4"
                    borderRadius="xl"
                    overflow="hidden"
                    boxShadow="0 15px 35px rgba(0, 0, 0, 0.35)"
                    border="1px solid rgba(255, 255, 255, 0.08)"
                    bg="rgba(0, 0, 0, 0.2)"
                  >
                    <img
                      src={slide.image}
                      alt={`${slide.subtitle} Screen`}
                      style={{
                        maxHeight: "100%",
                        maxWidth: "100%",
                        objectFit: "contain",
                      }}
                    />
                  </Box>

                  {/* Bottom: Feature Cards */}
                  <HStack gap="4" w="full">
                    {slide.features.map((feat, fIdx) => {
                      const FeatIcon = feat.icon;
                      return (
                        <Flex
                          key={fIdx}
                          flex="1"
                          gap="3"
                          p="3.5"
                          bg="rgba(255, 255, 255, 0.04)"
                          border="1px solid rgba(255, 255, 255, 0.08)"
                          borderRadius="2xl"
                          backdropFilter="blur(10px)"
                          align="start"
                        >
                          <Box
                            bg="rgba(255, 255, 255, 0.08)"
                            p="2"
                            rounded="xl"
                            color="purple.300"
                            flexShrink={0}
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                          >
                            <FeatIcon size={16} />
                          </Box>
                          <VStack align="start" gap="0.5" flex="1">
                            <Text
                              fontSize="11px"
                              fontWeight="bold"
                              color="white"
                              lineHeight="shorter"
                            >
                              {feat.title}
                            </Text>
                            <Text fontSize="9px" opacity="0.6" lineHeight="1.3">
                              {feat.text}
                            </Text>
                          </VStack>
                        </Flex>
                      );
                    })}
                  </HStack>
                </Box>
              );
            })}

            {/* Bottom dots pagination indicators */}
            <HStack
              position="absolute"
              bottom="4"
              left="50%"
              transform="translateX(-50%)"
              zIndex="25"
              gap="2"
              justify="center"
              w="full"
            >
              {slides.map((_, index) => (
                <Box
                  key={index}
                  w={currentSlide === index ? "14px" : "6px"}
                  h="6px"
                  borderRadius="full"
                  bg={
                    currentSlide === index
                      ? "white"
                      : "rgba(255, 255, 255, 0.3)"
                  }
                  cursor="pointer"
                  onClick={() => setCurrentSlide(index)}
                  transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
                />
              ))}
            </HStack>
          </Box>
        </Box>

        {/* ==================== FORMS OVERLAY (SIGN IN & SIGN UP) ==================== */}

        {/* 1. SIGN IN FORM CONTAINER (Occurs on the right side) */}
        <Flex
          w={{ base: "full", md: "50%" }}
          h="full"
          ml={{ base: "0", md: "50%" }}
          align="center"
          justify="center"
          py={{ base: 3, md: 10 }}
          px={{ base: 6, md: 10 }}
          transition="opacity 0.4s ease"
          opacity={isRegister ? 0 : 1}
          pointerEvents={isRegister ? "none" : "all"}
        >
          <VStack
            gap={{ base: 2.5, md: 4 }}
            align="stretch"
            w="full"
            maxW="360px"
          >
            <VStack gap="1" align="flex-start">
              <Heading
                size="2xl"
                fontWeight="black"
                color="gray.800"
                tracking="tight"
              >
                WELCOME BACK !
              </Heading>
              <Text fontSize="xs" color="gray.500">
                Welcome back! Please enter your details.
              </Text>
            </VStack>

            <form onSubmit={handleTraditionalSubmit}>
              <VStack gap={{ base: 1.5, md: 3 }} align="stretch">
                <Field.Root>
                  <Field.Label color="gray.700" fontWeight="bold" fontSize="xs">
                    Username
                  </Field.Label>
                  <Input
                    placeholder="Enter your username"
                    bg="transparent"
                    borderColor="gray.200"
                    color="gray.800"
                    size="md"
                    borderRadius="xl"
                    px="4"
                    _hover={{ borderColor: "gray.300" }}
                    _focus={{
                      borderColor: "#6B46C1",
                      boxShadow: "0 0 0 1px #6B46C1",
                    }}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={isLoading}
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label color="gray.700" fontWeight="bold" fontSize="xs">
                    Password
                  </Field.Label>
                  <HStack width="full" gap="0" position="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      bg="transparent"
                      borderColor="gray.200"
                      color="gray.800"
                      size="md"
                      borderRadius="xl"
                      px="4"
                      pr="10"
                      _hover={{ borderColor: "gray.300" }}
                      _focus={{
                        borderColor: "#6B46C1",
                        boxShadow: "0 0 0 1px #6B46C1",
                      }}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                    />
                    <Box
                      position="absolute"
                      right="3"
                      cursor="pointer"
                      color="gray.400"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </Box>
                  </HStack>
                </Field.Root>

                <HStack
                  justify="space-between"
                  width="full"
                  fontSize="xs"
                  py="0.5"
                >
                  <HStack gap="2">
                    <Checkbox.Root defaultChecked size="sm">
                      <Checkbox.HiddenInput />
                      <Checkbox.Control borderColor="gray.300">
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                      <Checkbox.Label color="gray.600" fontWeight="medium">
                        Remember me
                      </Checkbox.Label>
                    </Checkbox.Root>
                  </HStack>
                  <Button
                    variant="link"
                    color="#6B46C1"
                    fontWeight="bold"
                    fontSize="xs"
                  >
                    Forgot password
                  </Button>
                </HStack>

                <Button
                  type="submit"
                  width="full"
                  bg="#6B46C1"
                  color="white"
                  borderRadius="xl"
                  size="md"
                  fontWeight="bold"
                  mt="1"
                  disabled={isLoading}
                  _hover={{ bg: "#553C9A" }}
                >
                  {isLoading ? <Spinner size="xs" color="white" /> : "Sign in"}
                </Button>
              </VStack>
            </form>

            <VStack gap="1" align="center" width="full">
              <Text fontSize="2xs" color="gray.400">
                or sign in using social provider
              </Text>
              {isLoading ? (
                <Spinner size="xs" color="#6B46C1" />
              ) : (
                <Box id="google-signin-btn-login" />
              )}
            </VStack>

            <HStack
              justify="center"
              fontSize="xs"
              color="gray.500"
              pt={{ base: 0.5, md: 1 }}
            >
              <Text>Don't have an account?</Text>
              <Button
                variant="link"
                color="#6B46C1"
                fontWeight="black"
                onClick={() => {
                  setIsRegister(true);
                  setUsername("");
                  setPassword("");
                  setConfirmPassword("");
                }}
                gap="1"
              >
                Sign up <ArrowRight size={14} />
              </Button>
            </HStack>
          </VStack>
        </Flex>

        {/* 2. SIGN UP FORM CONTAINER (Occurs on the left side) */}
        <Flex
          w={{ base: "full", md: "50%" }}
          h="full"
          position="absolute"
          left="0"
          top="0"
          align="center"
          justify="center"
          py={{ base: 3, md: 10 }}
          px={{ base: 6, md: 10 }}
          transition="opacity 0.4s ease"
          opacity={isRegister ? 1 : 0}
          pointerEvents={isRegister ? "all" : "none"}
          display={isRegister || { base: "none", md: "flex" } ? "flex" : "none"}
        >
          <VStack
            gap={{ base: 2.5, md: 4 }}
            align="stretch"
            w="full"
            maxW="360px"
          >
            <VStack gap="1" align="flex-start">
              <Heading
                size="2xl"
                fontWeight="black"
                color="gray.800"
                tracking="tight"
              >
                CREATE ACCOUNT
              </Heading>
              <Text fontSize="xs" color="gray.500">
                Register a new admin profile to begin.
              </Text>
            </VStack>

            <form onSubmit={handleTraditionalSubmit}>
              <VStack gap={{ base: 1.5, md: 3 }} align="stretch">
                <Field.Root>
                  <Field.Label color="gray.700" fontWeight="bold" fontSize="xs">
                    Username
                  </Field.Label>
                  <Input
                    placeholder="Enter your username"
                    bg="transparent"
                    borderColor="gray.200"
                    color="gray.800"
                    size="md"
                    borderRadius="xl"
                    px="4"
                    _hover={{ borderColor: "gray.300" }}
                    _focus={{
                      borderColor: "#6B46C1",
                      boxShadow: "0 0 0 1px #6B46C1",
                    }}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={isLoading}
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label color="gray.700" fontWeight="bold" fontSize="xs">
                    Password
                  </Field.Label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    bg="transparent"
                    borderColor="gray.200"
                    color="gray.800"
                    size="md"
                    borderRadius="xl"
                    px="4"
                    _hover={{ borderColor: "gray.300" }}
                    _focus={{
                      borderColor: "#6B46C1",
                      boxShadow: "0 0 0 1px #6B46C1",
                    }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                  />
                </Field.Root>

                <Field.Root>
                  <Field.Label color="gray.700" fontWeight="bold" fontSize="xs">
                    Confirm Password
                  </Field.Label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    bg="transparent"
                    borderColor="gray.200"
                    color="gray.800"
                    size="md"
                    borderRadius="xl"
                    px="4"
                    _hover={{ borderColor: "gray.300" }}
                    _focus={{
                      borderColor: "#6B46C1",
                      boxShadow: "0 0 0 1px #6B46C1",
                    }}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isLoading}
                  />
                </Field.Root>

                <Button
                  type="submit"
                  width="full"
                  bg="#6B46C1"
                  color="white"
                  borderRadius="xl"
                  size="md"
                  fontWeight="bold"
                  mt="1"
                  disabled={isLoading}
                  _hover={{ bg: "#553C9A" }}
                >
                  {isLoading ? <Spinner size="xs" color="white" /> : "Sign up"}
                </Button>
              </VStack>
            </form>

            <VStack gap="1" align="center" width="full">
              <Text fontSize="2xs" color="gray.400">
                or sign up using social provider
              </Text>
              {isLoading ? (
                <Spinner size="xs" color="#6B46C1" />
              ) : (
                <Box id="google-signin-btn-register" />
              )}
            </VStack>

            <HStack
              justify="center"
              fontSize="xs"
              color="gray.500"
              pt={{ base: 0.5, md: 1 }}
            >
              <Text>Already have an account?</Text>
              <Button
                variant="link"
                color="#6B46C1"
                fontWeight="black"
                onClick={() => {
                  setIsRegister(false);
                  setUsername("");
                  setPassword("");
                  setConfirmPassword("");
                }}
                gap="1"
              >
                <ArrowLeft size={14} /> Sign in
              </Button>
            </HStack>
          </VStack>
        </Flex>
      </Box>
    </Flex>
  );
}
