export function journeyDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value));
}

export function journeyDeadline(value: string) {
  return `${new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(value))} (Brasília)`;
}

export function journeyPage(params: URLSearchParams) {
  const value = params.get("page") ?? "1";
  return params.getAll("page").length <= 1 && /^[1-9][0-9]{0,6}$/.test(value) && Number(value) <= 1000000 ? Number(value) : 1;
}

export function registrationNumber(value: string): string {
  return value.padStart(6, '0');
}
