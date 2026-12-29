/**
 * Transbank, al anular la inscripción («Abandonar y volver»), devuelve
 * TBK_TOKEN junto con TBK_ORDEN_COMPRA y TBK_ID_SESION.
 * En ese caso no hay que confirmar la inscripción ni marcarla como fallida.
 * Un rechazo o un timeout llegan solo con TBK_TOKEN y siguen el flujo de confirmación.
 * @see https://www.transbankdevelopers.cl/documentacion/oneclick
 */

export type OneclickReturnParams = {
  TBK_TOKEN?: string;
  TBK_ORDEN_COMPRA?: string;
  TBK_ID_SESION?: string;
};

function present(value: string | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

export function isOneclickInscriptionAbandoned(params: OneclickReturnParams): boolean {
  return (
    present(params.TBK_TOKEN) &&
    present(params.TBK_ORDEN_COMPRA) &&
    present(params.TBK_ID_SESION)
  );
}
