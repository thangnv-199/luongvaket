import { useCallback, useMemo, useState } from 'react';
import { FlatList } from 'react-native';
import EmptyData from 'src/components/EmptyData';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Box } from 'src/components/ui/box';
import { Center } from 'src/components/ui/center';
import { Fab, FabIcon } from 'src/components/ui/fab';
import { Heading } from 'src/components/ui/heading';
import { AddIcon, SearchIcon } from 'src/components/ui/icon';
import { Input, InputField, InputIcon, InputSlot } from 'src/components/ui/input';
import { Spinner } from 'src/components/ui/spinner';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import useAtomImmerState from 'src/hooks/useAtomImmerState';
import useDebounce from 'src/hooks/useDebounce';
import useRefreshControl from 'src/hooks/useRefreshControl';
import useRefreshQueryOnScreenFocus from 'src/hooks/useRefreshQueryOnScreenFocus';
import ExampleItem from '../../components/ExampleItem';
import ExampleListLoading from '../../components/ExampleListLoading';
import { exampleFilterAtom, IExample, useGetExampleList } from '../../services';

const ItemSeparator = () => <Box className="h-3" />;

/**
 * @screen
 * @description Màn hình danh sách ví dụ (tab). Mẫu: infinite query + pull to refresh +
 * tìm kiếm debounce + filter lưu trong Jotai atom
 * @author thangnv
 * @createdAt 16/11/2026
 */
export default function ExampleList() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const debounce = useDebounce();

  const [filter, setFilter] = useAtomImmerState(exampleFilterAtom);
  const [keyword, setKeyword] = useState(filter.tuKhoa);

  const { data, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } =
    useGetExampleList({ params: filter });

  const { refreshing, handleRefresh } = useRefreshControl(refetch);
  useRefreshQueryOnScreenFocus(refetch);

  const exampleList = useMemo(
    () => data?.pages.flatMap((page) => page?.records ?? []) ?? [],
    [data]
  );

  const handleChangeKeyword = (text: string) => {
    setKeyword(text);
    debounce(() =>
      setFilter((draft) => {
        draft.tuKhoa = text;
      })
    );
  };

  const handlePressItem = useCallback(
    (item: IExample) => navigation.navigate(SCREENS_NAME.EXAMPLE_DETAIL, { exampleId: item.id }),
    [navigation]
  );

  return (
    <SafeAreaViewCustom>
      <Box className="flex-1 px-4 pt-4">
        <Heading size="2xl" className="mb-4">
          Ví dụ
        </Heading>

        <Input className="mb-4 h-11">
          <InputSlot className="pl-1">
            <InputIcon as={SearchIcon} />
          </InputSlot>
          <InputField value={keyword} onChangeText={handleChangeKeyword} />
        </Input>

        {isLoading ? (
          <ExampleListLoading />
        ) : (
          <FlatList
            data={exampleList}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => <ExampleItem data={item} onPress={handlePressItem} />}
            ItemSeparatorComponent={ItemSeparator}
            ListEmptyComponent={<EmptyData />}
            showsVerticalScrollIndicator={false}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            onEndReachedThreshold={0.3}
            onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
            ListFooterComponent={
              <Center className="mb-24 py-4">
                {isFetchingNextPage && <Spinner color={theme.PRIMARY} />}
              </Center>
            }
          />
        )}
      </Box>

      <Fab
        size="lg"
        placement="bottom right"
        className="h-14 w-14 p-0"
        onPress={() => navigation.navigate(SCREENS_NAME.EXAMPLE_CREATE)}
      >
        <FabIcon as={AddIcon} />
      </Fab>
    </SafeAreaViewCustom>
  );
}
