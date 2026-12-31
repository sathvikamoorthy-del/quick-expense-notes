// The entry box (REQ-276, REQ-277, REQ-278) with user-friendly onboarding guide, clickable examples, and code reference.
import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  AlertIcon,
  Badge,
  Box,
  Button,
  Collapse,
  Heading,
  HStack,
  SimpleGrid,
  Table,
  Tbody,
  Td,
  Text,
  Textarea,
  Th,
  Thead,
  Tr,
  VStack,
  Wrap,
  WrapItem,
} from '@chakra-ui/react';
import { api } from '../api/client';
import { type ApiClient, type ExpandResult, saveEntries, useExpandAll } from './useExpand';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function savedMessage(saved: number, notSaved: number): string {
  const head = `${saved} ${saved === 1 ? 'entry' : 'entries'} saved`;
  return notSaved > 0 ? `${head}, ${notSaved} not saved.` : `${head}.`;
}

const SAMPLE_PROMPTS = [
  { label: 'AI Sentence: Coffee at Starbucks', value: 'coffee 120 at starbucks yesterday' },
  { label: 'AI Sentence: Apollo Medicines', value: 'medicines 450 at apollo today' },
  { label: 'Quick Code: Swiggy Lunch', value: 'SWG 390 yd lunch' },
  { label: 'Quick Code: Uber Ride', value: 'UBR 1.5k td airport' },
];

function ResultRow({ index, result }: { index: number; result: ExpandResult }) {
  const { entry } = result;
  return (
    <Tr>
      <Td isNumeric>{index}</Td>
      <Td fontFamily="mono">
        {result.typed}
        {result.ai && <Badge ml={2} colorScheme="purple" title="Read with AI help">AI</Badge>}
      </Td>
      {result.ok && entry ? (
        <>
          <Td>{entry.merchant ?? '-'}</Td>
          <Td>{entry.category}</Td>
          <Td isNumeric>{entry.amount}</Td>
          <Td>{formatDate(entry.date)}</Td>
          <Td>{entry.note ?? ''}</Td>
        </>
      ) : (
        <Td colSpan={5} color="red.600">Error: {result.error}</Td>
      )}
    </Tr>
  );
}

function ResultTable({ results }: { results: ExpandResult[] }) {
  return (
    <Box borderWidth="1px" borderRadius="md" p={3} bg="gray.50">
      <Text fontSize="sm" fontWeight="semibold" mb={2} color="gray.700">
        Step 2: Review parsed details below, then click Save
      </Text>
      <Table size="sm" aria-label="Expanded entries" bg="white">
        <Thead>
          <Tr><Th isNumeric>#</Th><Th>Typed</Th><Th>Merchant</Th><Th>Category</Th><Th isNumeric>Amount</Th><Th>Date</Th><Th>Note</Th></Tr>
        </Thead>
        <Tbody>
          {results.map((result, i) => <ResultRow key={i} index={i + 1} result={result} />)}
        </Tbody>
      </Table>
    </Box>
  );
}

type SaveState =
  | { kind: 'idle' }
  | { kind: 'saving' }
  | { kind: 'saved'; message: string; failed: ExpandResult[] }
  | { kind: 'refused'; message: string }
  | { kind: 'failed'; message: string };

export function EntryBox({ client = api }: { client?: ApiClient }) {
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [request, setRequest] = useState(0);
  const [save, setSave] = useState<SaveState>({ kind: 'idle' });
  const [showGuide, setShowGuide] = useState(false);

  const result = useExpandAll(submitted, client, request);
  const blank = !text.replace(/[;\s]/g, '');
  const saving = save.kind === 'saving';

  const review = result.status === 'success' && result.data?.ok ? result.data.results ?? [] : null;
  const canSave = review !== null && text === submitted && review.some((r) => r.ok) && !saving;

  const expand = (event: React.FormEvent) => {
    event.preventDefault();
    if (blank || saving) return;
    setSave({ kind: 'idle' });
    setSubmitted(text);
    setRequest((n) => n + 1);
  };

  const appendSample = (sample: string) => {
    setSave({ kind: 'idle' });
    setSubmitted(null);
    setText((prev) => (prev.trim() ? `${prev.trim()}\n${sample}` : sample));
  };

  const saveReview = async () => {
    if (!canSave || review === null || submitted === null) return;
    setSave({ kind: 'saving' });
    try {
      const answer = await saveEntries(submitted, review, client);
      if (!answer.ok) {
        setSave({ kind: 'refused', message: answer.error ?? '' });
        return;
      }
      const failed = answer.failed ?? [];
      setSave({ kind: 'saved', message: savedMessage(answer.saved ?? 0, failed.length), failed });
      setText(failed.map((f) => f.typed).join('\n'));
      setSubmitted(null);
    } catch (e) {
      setSave({ kind: 'failed', message: e instanceof Error ? e.message : String(e) });
    }
  };

  return (
    <Box as="section" maxW="4xl" mx="auto" p={4}>
      <Box mb={5} p={4} borderWidth="1px" borderRadius="md" bg="teal.50" borderColor="teal.200">
        <HStack justify="space-between" align="start" flexWrap="wrap" gap={2}>
          <Box>
            <Heading as="h2" size="sm" color="teal.800">How to Log Expenses</Heading>
            <Text fontSize="sm" color="teal.900" mt={1}>
              Type plain English sentences (parsed by AI) or quick shorthand codes—one per line—then click <strong>Expand</strong> to preview and <strong>Save</strong>.
            </Text>
          </Box>
          <Button size="xs" colorScheme="teal" variant="outline" onClick={() => setShowGuide((v) => !v)}>
            {showGuide ? 'Hide Code Cheat-Sheet' : 'View Code Cheat-Sheet'}
          </Button>
        </HStack>

        <Box mt={3}>
          <Text fontSize="xs" fontWeight="bold" color="teal.700" mb={1.5}>TRY AN EXAMPLE (CLICK TO INSERT):</Text>
          <Wrap spacing={2}>
            {SAMPLE_PROMPTS.map((item) => (
              <WrapItem key={item.label}>
                <Button size="xs" bg="white" borderWidth="1px" borderColor="teal.300" _hover={{ bg: 'teal.100' }} onClick={() => appendSample(item.value)}>
                  + {item.label}
                </Button>
              </WrapItem>
            ))}
          </Wrap>
        </Box>

        <Collapse in={showGuide} animateOpacity>
          <Box mt={4} p={3} bg="white" borderRadius="md" borderWidth="1px" fontSize="xs">
            <Text fontWeight="bold" mb={2}>Format: <code>&lt;code&gt; &lt;amount&gt; [date: td | yd | dd/mm] [note]</code></Text>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <Box>
                <Text fontWeight="semibold" mb={1}>Merchant Codes (Auto-sets Category):</Text>
                <Text><strong>SWG</strong>: Swiggy (Food) • <strong>ZMT</strong>: Zomato (Food)</Text>
                <Text><strong>UBR</strong>: Uber (Travel) • <strong>OLA</strong>: Ola (Travel)</Text>
                <Text><strong>AMZ</strong>: Amazon (Shopping) • <strong>NFX</strong>: Netflix (Entertainment)</Text>
                <Text><strong>APL</strong>: Apollo (Health) • <strong>BSN</strong>: BSNL (Utilities)</Text>
              </Box>
              <Box>
                <Text fontWeight="semibold" mb={1}>Category Codes &amp; Shortcuts:</Text>
                <Text><strong>F</strong>: Food • <strong>T</strong>: Travel • <strong>R</strong>: Rent • <strong>U</strong>: Utilities</Text>
                <Text><strong>S</strong>: Shopping • <strong>H</strong>: Health • <strong>E</strong>: Entertainment • <strong>O</strong>: Other</Text>
                <Text mt={1}><strong>Dates:</strong> <code>td</code> (Today), <code>yd</code> (Yesterday), <code>12/11</code> • <strong>Amount:</strong> <code>1.5k</code> = 1500</Text>
              </Box>
            </SimpleGrid>
          </Box>
        </Collapse>
      </Box>

      <form onSubmit={expand}>
        <VStack align="stretch" spacing={3}>
          <Textarea
            aria-label="Short entries"
            placeholder={'Type plain sentences or short codes (one per line):\ncoffee 120 at starbucks yesterday\nSWG 390 yd lunch'}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            fontFamily="mono"
            autoComplete="off"
            spellCheck={false}
          />
          <HStack>
            <Button type="submit" colorScheme="teal" isDisabled={blank || saving}>
              1. Expand &amp; Preview
            </Button>
            <Button colorScheme="green" onClick={saveReview} isDisabled={!canSave} isLoading={saving} loadingText="Saving">
              2. Save Entries
            </Button>
          </HStack>
        </VStack>
      </form>

      <Box mt={4} aria-live="polite">
        {save.kind === 'saved' && (
          <Alert status="success" mb={4} borderRadius="md">
            <AlertIcon />
            <Box>
              <Text role="status" fontWeight="semibold">{save.message}</Text>
              {save.failed.map((f, i) => (
                <Text key={i} color="red.600" fontSize="sm"><Text as="span" fontFamily="mono">{f.typed}</Text>: Error: {f.error}</Text>
              ))}
            </Box>
          </Alert>
        )}
        {save.kind === 'refused' && <Text role="alert" color="red.600" mb={4}>Error: {save.message}</Text>}
        {save.kind === 'failed' && <Text role="alert" color="red.600" mb={4}>Could not save the entries: {save.message}</Text>}
        {submitted !== null && result.status === 'loading' && <Text>Expanding…</Text>}
        {result.status === 'error' && <Text role="alert" color="red.600">Could not expand the entries: {result.error}</Text>}
        {review !== null && submitted !== null && <ResultTable results={review} />}
        {result.status === 'success' && result.data && !result.data.ok && <Text role="alert" color="red.600">Error: {result.data.error}</Text>}
      </Box>

      <HStack spacing={4} mt={6} pt={4} borderTopWidth="1px">
        <Button as={RouterLink} to="/saved-entries" size="sm" variant="outline" colorScheme="teal">
          View Saved Entries
        </Button>
        <Button as={RouterLink} to="/summary" size="sm" variant="outline" colorScheme="teal">
          View Monthly Summary
        </Button>
      </HStack>
    </Box>
  );
}
