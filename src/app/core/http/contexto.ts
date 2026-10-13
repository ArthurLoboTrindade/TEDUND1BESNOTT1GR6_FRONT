import { HttpContext, HttpContextToken } from '@angular/common/http';

export const SEM_AVISO_DE_ERRO = new HttpContextToken<boolean>(() => false);

export function semAvisoDeErro(): HttpContext {
  return new HttpContext().set(SEM_AVISO_DE_ERRO, true);
}