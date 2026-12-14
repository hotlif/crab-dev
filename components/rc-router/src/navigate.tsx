import { useLayoutEffect } from '@crab-dev/aot-dom';
import { useNavigate } from './hooks.js';
import type { NavigateProps } from './types.js';

function Navigate({ to, replace, state, relative }: NavigateProps) {
    const navigate = useNavigate();
    useLayoutEffect(() => {
        navigate(to, { replace, state, relative });
    }, () => [navigate, relative, replace, state, to]);
    return null;
}

export default Navigate;
