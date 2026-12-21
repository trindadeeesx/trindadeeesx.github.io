// Entry point of the page: one script, so every panel shares the same API client.
import '@trindade/ui/scripts/tabs';
import { startLog } from '@trindade/api-console/log';
import { startServerDialog } from '@trindade/api-console/server';
import { api } from '../lib/api/client';
import './order';
import './orders';
import './dead';

startLog(api);
startServerDialog(api, () => undefined);
