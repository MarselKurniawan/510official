// Presentation only: the catalog has no product category column yet.
export function isHangingMerch(nameEn: string, nameId: string): boolean {
  return /\b(tee|tees|t-shirt|tshirt|shirt|hoodie|sweatshirt|jacket|kaos|kemeja|jaket|crewneck|jersey|long\s*sleeve|lengan\s*panjang)\b/i.test(`${nameEn} ${nameId}`);
}
