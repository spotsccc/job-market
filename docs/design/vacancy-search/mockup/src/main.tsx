import {
  Box,
  Container,
  Group,
  MantineProvider,
  Paper,
  SegmentedControl,
  Stack,
  Tabs,
  Text,
  Title,
  Typography,
  createTheme,
} from '@mantine/core';
import { marked } from 'marked';
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

import rules from '../../README.md';
import { EMPTY, INITIAL, NOTHING_FOUND, SearchPage } from './search-page.tsx';

const theme = createTheme({});

const VIEWS = [
  { value: 'desktop', label: 'Компьютер' },
  { value: 'mobile', label: 'Телефон' },
  { value: 'blank', label: 'Без запроса' },
  { value: 'empty', label: 'Ничего не найдено' },
];

function Mockup(): ReactNode {
  const [view, setView] = useState('desktop');
  const mobile = view === 'mobile';
  const initial = view === 'blank' ? EMPTY : view === 'empty' ? NOTHING_FOUND : INITIAL;
  return (
    <Stack gap="md">
      <Group>
        <SegmentedControl data={VIEWS} value={view} onChange={setView} />
        <Text size="sm" c="dimmed">
          Фильтры, плашки и сортировка в макете кликаются. Числа и вакансии выдуманы.
        </Text>
      </Group>
      <Paper withBorder radius="md" w={mobile ? 390 : '100%'} mx={mobile ? 'auto' : undefined}>
        <SearchPage key={view} initial={initial} compact={mobile} />
      </Paper>
    </Stack>
  );
}

const RULES_HTML = marked.parse(rules, { async: false });

function Requirements(): ReactNode {
  return (
    <Typography maw={960}>
      <div dangerouslySetInnerHTML={{ __html: RULES_HTML }} />
    </Typography>
  );
}

function App(): ReactNode {
  return (
    <MantineProvider theme={theme}>
      <Container size={1360} py="lg">
        <Stack gap="md">
          <Box>
            <Title order={1} size="h2">
              Поиск вакансий: итоговый дизайн
            </Title>
            <Text c="dimmed">Ориентир для всех фич страницы /vacancies. Собрано на Mantine 9 без своих стилей.</Text>
          </Box>
          <Tabs defaultValue="mockup">
            <Tabs.List>
              <Tabs.Tab value="mockup">Макет</Tabs.Tab>
              <Tabs.Tab value="rules">Требования и правила</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="mockup" pt="md">
              <Mockup />
            </Tabs.Panel>
            <Tabs.Panel value="rules" pt="md">
              <Requirements />
            </Tabs.Panel>
          </Tabs>
        </Stack>
      </Container>
    </MantineProvider>
  );
}

const root = document.getElementById('root');
if (root !== null) createRoot(root).render(<App />);
