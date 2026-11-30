import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export const coinsPerSubscriber = 10;
export const subscriberOptions = [10, 25, 50, 100];

export type CampaignStatus = 'active' | 'completed' | 'paused';

export type Campaign = {
  videoId: string;
  subscriberGoal: number;
  claimed: boolean;
  status?: CampaignStatus;
};

const storageKey = 'campaigns';
const storage = createAsyncStorage('campaigns');

export function getShortId(url: string) {
  return /^https?:\/\/(?:(?:www|m)\.)?youtube\.com\/shorts\/([\w-]{11})\/?(?:[?#][^\s]*)?$/i.exec(
    url.trim(),
  )?.[1];
}

const CampaignContext = createContext<{
  campaigns: Campaign[];
  ready: boolean;
  storageError: boolean;
  addCampaign: (
    videoId: string,
    subscriberGoal: number,
    startPaused: boolean,
  ) => void;
  claimPoints: (videoId: string) => void;
  setCampaignPaused: (videoId: string, paused: boolean) => void;
} | null>(null);

export function CampaignProvider({ children }: { children: ReactNode }) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [ready, setReady] = useState(false);
  const pendingWrite = useRef(Promise.resolve());
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    let active = true;
    storage
      .getItem(storageKey)
      .then(value => {
        if (active) {
          setCampaigns(value ? JSON.parse(value) : []);
          setReady(true);
        }
      })
      .catch(() => {
        if (active) setStorageError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (ready) {
      pendingWrite.current = pendingWrite.current
        .then(() => storage.setItem(storageKey, JSON.stringify(campaigns)))
        .then(
          () => setStorageError(false),
          () => setStorageError(true),
        );
    }
  }, [campaigns, ready]);

  function addCampaign(
    videoId: string,
    subscriberGoal: number,
    startPaused: boolean,
  ) {
    setCampaigns(current =>
      current.some(campaign => campaign.videoId === videoId)
        ? current
        : [
            {
              videoId,
              subscriberGoal,
              claimed: false,
              status: startPaused ? 'paused' : 'active',
            },
            ...current,
          ],
    );
  }

  function claimPoints(videoId: string) {
    setCampaigns(current =>
      current.map(campaign =>
        campaign.videoId === videoId && !campaign.claimed
          ? { ...campaign, claimed: true }
          : campaign,
      ),
    );
  }

  function setCampaignPaused(videoId: string, paused: boolean) {
    setCampaigns(current =>
      current.map(campaign =>
        campaign.videoId === videoId && campaign.status !== 'completed'
          ? { ...campaign, status: paused ? 'paused' : 'active' }
          : campaign,
      ),
    );
  }

  return (
    <CampaignContext.Provider
      value={{
        campaigns,
        ready,
        storageError,
        addCampaign,
        claimPoints,
        setCampaignPaused,
      }}
    >
      {children}
    </CampaignContext.Provider>
  );
}

export function useCampaigns() {
  const context = useContext(CampaignContext);
  if (!context) throw new Error('CampaignProvider is missing.');
  return context;
}
