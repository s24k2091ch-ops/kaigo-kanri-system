interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'default';
}

export default function Badge({ children, variant = 'default' }: BadgeProps) {
  let bgColor = 'var(--color-surface-hover)';
  let textColor = 'var(--color-text)';

  switch (variant) {
    case 'primary':
      bgColor = 'var(--color-primary-light)';
      textColor = 'var(--color-primary-hover)';
      break;
    case 'secondary':
      bgColor = '#fef3c7'; // amber-100
      textColor = '#b45309'; // amber-700
      break;
    case 'success':
      bgColor = 'var(--color-success-light)';
      textColor = '#047857'; // emerald-700
      break;
    case 'danger':
      bgColor = 'var(--color-danger-light)';
      textColor = '#b91c1c'; // red-700
      break;
  }

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '0.25rem 0.75rem',
      borderRadius: 'var(--radius-full)',
      fontSize: '0.75rem',
      fontWeight: 600,
      backgroundColor: bgColor,
      color: textColor,
      lineHeight: 1
    }}>
      {children}
    </span>
  );
}
