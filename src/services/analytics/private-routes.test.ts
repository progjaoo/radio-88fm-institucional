import { describe, expect, it } from 'vitest';
import { isPrivateListenerRoute } from './private-routes';
describe('private listener route metrics exclusion', () => {
 it.each(['/minha-conta','/minhas-inscricoes','/promocoes/fixture','/sorteio-premio-sintetico'])('excludes %s',path=>expect(isPrivateListenerRoute(path)).toBe(true));
 it.each(['/','/promocoes','/conteudos'])('preserves public route %s',path=>expect(isPrivateListenerRoute(path)).toBe(false));
});
