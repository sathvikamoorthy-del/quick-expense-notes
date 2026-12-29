// Guards the pages that need a signed-in user (REQ-275).
import React, { useEffect, useState } from 'react';
import { Button, Center, Flex, Heading, Spacer, Spinner, Text } from '@chakra-ui/react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { demoSignIn, signOut, useSession } from './useSession';

export function RequireAuth({ children }: { children?: React.ReactNode }) {
  const user = useSession((s) => s.user);
  const [searchParams] = useSearchParams();
  const isDemo = searchParams.get('demo') === '1';
  const [status, setStatus] = useState<'idle' | 'loading' | 'failed'>(isDemo && !user ? 'loading' : 'idle');

  useEffect(() => {
    if (user || !isDemo || status === 'failed') return;
    let active = true;
    setStatus('loading');

    const run = async () => {
      for (let i = 0; i < 5; i++) {
        if (!active) return;
        const res = await demoSignIn();
        if (res.ok) {
          if (active) setStatus('idle');
          return;
        }
        await new Promise((r) => setTimeout(r, 3000));
      }
      if (active) setStatus('failed');
    };

    run();
    return () => { active = false; };
  }, [user, isDemo]);

  if (!user) {
    if (isDemo && status !== 'failed') {
      return (
        <Center h="100vh">
          <Flex direction="column" align="center" gap={3} textAlign="center" px={4}>
            <Spinner size="lg" color="teal.500" />
            <Text fontWeight="bold">Starting live demo session...</Text>
            <Text fontSize="sm" color="gray.500">Connecting to server (may take ~40s if waking up)</Text>
          </Flex>
        </Center>
      );
    }
    return <Navigate to="/sign-in" replace />;
  }

  return (
    <>
      <Flex as="header" align="center" gap={4} px={4} py={2} borderBottomWidth="1px">
        <Heading as="h1" size="md">Quick Expense Notes</Heading>
        <Spacer />
        <Text>{user.email}</Text>
        <Button size="sm" onClick={signOut}>Sign out</Button>
      </Flex>
      {children}
    </>
  );
}
