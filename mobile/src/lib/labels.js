export const L = {
  listingType: { sale: 'Худалдах', rent: 'Түрээслэх' },
  propertyType: { apartment: 'Орон сууц', house: 'Хаус', land: 'Газар', office: 'Оффис', commercial: 'Худалдааны', other: 'Бусад' },
  propertyStatus: { draft: 'Ноорог', active: 'Идэвхтэй', reserved: 'Захиалсан', sold: 'Зарагдсан', rented: 'Түрээслэгдсэн', withdrawn: 'Татсан' },
  clientType: { buyer: 'Худалдан авагч', seller: 'Худалдагч', tenant: 'Түрээслэгч', landlord: 'Түрээслүүлэгч' },
  clientStatus: { new: 'Шинэ', contacted: 'Холбогдсон', qualified: 'Сонирхолтой', negotiating: 'Хэлэлцэж буй', won: 'Амжилттай', lost: 'Алдсан' },
  showingStatus: { scheduled: 'Товлосон', completed: 'Болсон', cancelled: 'Цуцалсан', no_show: 'Ирээгүй' },
  dealStage: { offer: 'Санал', negotiation: 'Хэлэлцээр', contract: 'Гэрээ', closed_won: 'Амжилттай хаасан', closed_lost: 'Алдсан' },
  role: { agent: 'Агент', manager: 'Менежер', admin: 'Админ' },
};

const GREEN = ['sold', 'rented', 'completed', 'won', 'closed_won'];
const RED = ['withdrawn', 'cancelled', 'lost', 'closed_lost', 'no_show'];
const AMBER = ['reserved', 'negotiating', 'negotiation', 'contract', 'qualified', 'contacted'];
export const statusColor = (s) =>
  GREEN.includes(s) ? ['#e3f6e8', '#1e7b3a'] : RED.includes(s) ? ['#fde8e6', '#c0392b'] : AMBER.includes(s) ? ['#fff4d6', '#8a6100'] : ['#e8f0fe', '#1a56db'];
