// S01 Sign in (REQ-275): auto-starts guest demo session on live link, with manual sign-in fallback.
import React, { useEffect, useState } from 'react';
import { Box, Button, Center, Divider, Flex, FormControl, FormLabel, Heading, Input, Spinner, Text } from '@chakra-ui/react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { type ApiClient, demoSignIn, signIn } from './useSession';

export function SignIn({ client = api }: { client?: ApiClient }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isManual = searchParams.get('manual') === '1';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [autoDemoBusy, setAutoDemoBusy] = useState(!isManual);

  useEffect(() => {
    if (!autoDemoBusy) return;
    let active = true;

    const autoStartDemo = async () => {
      for (let attempt = 1; attempt <= 5; attempt++) {
        if (!active) return;
        const result = await demoSignIn(client);
        if (result.ok) {
          if (active) navigate('/entries', { replace: true });
          return;
        }
        if (attempt < 5) {
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
      if (active) {
        setAutoDemoBusy(false);
        setError('Could not connect to demo server. You can sign in manually or retry below.');
      }
    };

    autoStartDemo();
    return () => { active = false; };
  }, [autoDemoBusy, client, navigate]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const result = await signIn(email, password, client);
    setBusy(false);
    if (result.ok) navigate('/entries', { replace: true });
    else setError(result.error);
  };

  const retryDemo = () => {
    setError(null);
    if (isManual) {
      const next = new URLSearchParams(searchParams);
      next.delete('manual');
      setSearchParams(next, { replace: true });
    }
    setAutoDemoBusy(true);
  };

  if (autoDemoBusy) {
    return (
      <Center h="100vh">
        <Flex direction="column" align="center" gap={3} textAlign="center" px={4}>
          <Spinner size="lg" color="teal.500" />
          <Text fontWeight="bold">Opening Quick Expense Notes Demo...</Text>
          <Text fontSize="sm" color="gray.500">Connecting to server (may take ~40s on first visit)</Text>
          <Button size="xs" variant="link" onClick={() => setAutoDemoBusy(false)}>
            Cancel &amp; Sign in manually
          </Button>
        </Flex>
      </Center>
    );
  }

  return (
    <Box as="main" maxW="md" mx="auto" mt={12} p={6} borderWidth="1px" borderRadius="md">
      <Heading as="h1" size="md">Quick Expense Notes</Heading>
      <Text mt={2} mb={6}>Sign in to see and change only your own expenses.</Text>
      <form onSubmit={submit} noValidate>
        <FormControl mb={4}>
          <FormLabel>Email</FormLabel>
          <Input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </FormControl>
        <FormControl mb={4}>
          <FormLabel>Password (at least 8 characters)</FormLabel>
          <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </FormControl>
        {error && <Text role="alert" color="red.600" mb={4}>{error}</Text>}
        <Flex justify="flex-end">
          <Button type="submit" isLoading={busy}>Sign in</Button>
        </Flex>
      </form>
      <Divider my={6} />
      <Button w="full" variant="outline" colorScheme="teal" onClick={retryDemo}>
        Start Live Demo (No Login Required)
      </Button>
    </Box>
  );
}
