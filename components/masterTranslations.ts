import { Locale } from '../translations';
import {
  MasterStrings,
  MasterLocaleMap,
  MASTER_PT_PT,
  MASTER_PT_BR
} from './masterTranslationsTypes';
import {
  MASTER_EN_US,
  MASTER_ES_ES,
  MASTER_FR_FR,
  MASTER_IT_IT
} from './masterTranslationsA';
import {
  MASTER_RU_RU,
  MASTER_HI_IN,
  MASTER_BN_BD
} from './masterTranslationsB';
import {
  MASTER_EN_GB,
  MASTER_DE_DE,
  MASTER_NL_NL
} from './masterTranslationsC';

export type { MasterStrings };

export const MASTER_TRANSLATIONS: MasterLocaleMap = {
  'pt-PT': MASTER_PT_PT,
  'pt-BR': MASTER_PT_BR,
  'en-US': MASTER_EN_US,
  'en-GB': MASTER_EN_GB,
  'de-DE': MASTER_DE_DE,
  'nl-NL': MASTER_NL_NL,
  'es-ES': MASTER_ES_ES,
  'fr-FR': MASTER_FR_FR,
  'it-IT': MASTER_IT_IT,
  'ru-RU': MASTER_RU_RU,
  'hi-IN': MASTER_HI_IN,
  'bn-BD': MASTER_BN_BD
};

export const getMasterStrings = (locale: Locale): MasterStrings => {
  return MASTER_TRANSLATIONS[locale] || MASTER_PT_PT;
};
