import { useTranslation } from 'react-i18next';
const HitachiLogo = (props) => {
  const { t } = useTranslation();
  return (
    <svg width="100" height="20" viewBox="0 0 100 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4.32624 0.581543H16.695L0.695038 12.156M4.32624 0.581543L0.695038 12.156M4.32624 0.581543L7.16312 19.6454M0.695038 12.156L7.16312 19.6454M0.695038 12.156L18.9645 17.4893M7.16312 19.6454L18.9645 17.4893M7.16312 19.6454L17.9433 9.09218M18.9645 17.4893L17.9433 9.09218M18.9645 17.4893L11.9291 8.63828L17.9433 9.09218" stroke="#414141" strokeWidth="0.7" strokeLinejoin="round" />
      <text x="30" y="15" fill="black">{t('LogoLabel')}</text>
    </svg>
  );
};

export default HitachiLogo;
