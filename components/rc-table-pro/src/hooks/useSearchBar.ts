import { useState, type Dispatch, type SetStateAction } from "@crab-dev/aot-dom";

export interface UseSearchBarReturn {
    searchKeyword: string;
    setSearchKeyword: Dispatch<SetStateAction<string>>;
    searchMatchCount: number;
    setSearchMatchCount: Dispatch<SetStateAction<number>>;
    searchActiveIndex: number;
    setSearchActiveIndex: Dispatch<SetStateAction<number>>;
}

export function useSearchBar(initialKeyword = ''): UseSearchBarReturn {
    const [searchKeyword, setSearchKeyword] = useState(initialKeyword);
    const [searchMatchCount, setSearchMatchCount] = useState(0);
    const [searchActiveIndex, setSearchActiveIndex] = useState(0);

    return {
        get searchKeyword() { return searchKeyword; },
        get setSearchKeyword() { return setSearchKeyword; },
        get searchMatchCount() { return searchMatchCount; },
        get setSearchMatchCount() { return setSearchMatchCount; },
        get searchActiveIndex() { return searchActiveIndex; },
        get setSearchActiveIndex() { return setSearchActiveIndex; },
    };
}
