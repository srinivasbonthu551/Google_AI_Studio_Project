
export interface GroundingChunk {
  maps: {
    uri: string;
    title: string;
    placeAnswerSources?: {
      reviewSnippets?: {
        uri: string;
        title: string;
        snippet: string;
      }[];
    };
  };
}

export interface UserCoordinates {
    latitude: number;
    longitude: number;
}
