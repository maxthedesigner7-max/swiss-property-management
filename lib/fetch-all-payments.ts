const PAGE_SIZE = 500;

/**
 * Every payment the list endpoint returns (all pages), newest due date first.
 * `query` adds filters, e.g. "status=OVERDUE". Throws if a page can't be loaded.
 */
export async function fetchAllPayments(query = "") {
  const pageUrl = (page: number) => `/api/payments?${query ? `${query}&` : ""}page=${page}&pageSize=${PAGE_SIZE}`;
  const loadPage = async (page: number) => {
    const response = await fetch(pageUrl(page));
    if (!response.ok) {
      throw Error(`Couldn't load payments (status ${response.status})`);
    }
    return response.json();
  };
  const first = await loadPage(1);
  const payments = [...(first?.data ?? [])];
  const pageCount = Math.ceil((first?.total ?? payments.length) / PAGE_SIZE);
  for (let page = 2; page <= pageCount; page++) {
    payments.push(...((await loadPage(page))?.data ?? []));
  }
  return payments;
}
