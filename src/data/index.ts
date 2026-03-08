import { generateAllSnapshots } from './generators';
import type { DailySnapshot } from '../types/subscription';

export const RAW_DATA: DailySnapshot[] = generateAllSnapshots();
