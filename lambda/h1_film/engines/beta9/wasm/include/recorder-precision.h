#pragma once

int hs_beta9_linux_server_film(void);

static inline float hs_beta9_wander_elevation(float wave)
{
    /* Linux SSE rounds the product to float. Windows x86 keeps it in x87
       through the subtraction before storing the final angle. */
    if (hs_beta9_linux_server_film())
        return -(wave * 1.5707964f - 3.1415927f);
    return (float)-((double)wave * 1.5707964f - 3.1415927f);
}
