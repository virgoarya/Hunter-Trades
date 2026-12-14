import WidgetCard from '../components/WidgetCard';

export default function NewsWidget({ loading }) {
  return (
    <WidgetCard
      title="Berita Pasar"
      span={6}
      minHeight={320}
      loading={loading}
      tooltip="Berita finansial terkini."
    >
      <div className="db-empty-state">
        <p>Berita pasar akan muncul di sini segera.</p>
      </div>
    </WidgetCard>
  );
}